import pandas as pd
import numpy as np
import torch
import math
from pathlib import Path
from typing import List, Tuple, Optional
import logging

logger = logging.getLogger(__name__)

def _log_norm(M: np.ndarray) -> np.ndarray:
    """Log-normalise a matrix: log1p(M) / log1p(max), zero-safe."""
    lm = np.log1p(M)
    mx = lm.max()
    return lm / mx if mx > 0 else lm

def _zscore(arr: np.ndarray) -> np.ndarray:
    """Row-wise z-score; columns with std==0 left as 0."""
    mu = arr.mean(axis=0, keepdims=True)
    sd = arr.std(axis=0, keepdims=True)
    sd[sd == 0] = 1.0
    return (arr - mu) / sd

class FoodTradeDataset:
    def __init__(
        self,
        data_dir: str,
        crop: str = "Maize (corn)",
        window_size: int = 4,
        year_range: range = range(1995, 2023)
    ):
        self.data_dir = Path(data_dir)
        self.crop = crop
        self.window_size = window_size
        self.years = list(year_range)
        
        # Paths to required CSVs
        self.trade_path = self.data_dir / "filtered_trade.csv"
        self.production_path = self.data_dir / "filtered_production.csv"
        self.prices_path = self.data_dir / "filtered_producerprices.csv"
        self.cpi_path = self.data_dir / "filtered_consumerpriceindex.csv"
        self.weather_pop_path = self.data_dir / "merged_weather_population.csv"
        
        self._check_files()
        self._load_metadata()

    def _check_files(self):
        for p in [self.trade_path, self.production_path, self.prices_path, self.cpi_path, self.weather_pop_path]:
            if not p.exists():
                logger.warning(f"File missing: {p}")

    def _load_metadata(self):
        """Pre-load data to discover common countries."""
        try:
            trade_df = self._load_trade(self.years)
            prod_df = self._load_production(self.years)
            weather_df = self._load_weather(self.years)
            
            reporters = set(trade_df["Reporter Countries"].dropna().str.strip().unique())
            partners  = set(trade_df["Partner Countries"].dropna().str.strip().unique())
            trade_countries = reporters | partners
            weather_countries = set(weather_df["Area"].dropna().str.strip().unique())
            
            self.countries = sorted(list(trade_countries & weather_countries))
            self.n_countries = len(self.countries)
            self.country_to_idx = {c: i for i, c in enumerate(self.countries)}
            
            # Pre-calculate climate rolling stats
            self.climate_rolling = self._build_climate_rolling(weather_df)
        except Exception as e:
            logger.error(f"Error loading metadata: {e}")
            self.countries = []
            self.n_countries = 0

    def _load_trade(self, years) -> pd.DataFrame:
        cols = ["Reporter Countries", "Partner Countries", "Item", "Element", "Year", "Value"]
        df = pd.read_csv(self.trade_path, usecols=cols, low_memory=False)
        df = df[df["Item"].str.strip() == self.crop.strip()]
        df = df[df["Year"].isin(years)]
        df["Value"] = pd.to_numeric(df["Value"], errors="coerce").fillna(0.0)
        return df

    def _load_production(self, years) -> pd.DataFrame:
        cols = ["Area", "Item", "Element", "Year", "Value"]
        df = pd.read_csv(self.production_path, usecols=cols, low_memory=False)
        df = df[df["Item"].str.strip() == self.crop.strip()]
        df = df[df["Year"].isin(years)]
        df["Value"] = pd.to_numeric(df["Value"], errors="coerce").fillna(0.0)
        return df

    def _load_ppi(self, years) -> pd.DataFrame:
        cols = ["Area", "Item", "Element", "Year", "Value"]
        df = pd.read_csv(self.prices_path, usecols=cols, low_memory=False)
        df = df[df["Element"].str.contains("Producer Price Index", na=False)]
        df = df[df["Item"].str.strip() == self.crop.strip()]
        df = df[df["Year"].isin(years)]
        df["Value"] = pd.to_numeric(df["Value"], errors="coerce").fillna(0.0)
        return df

    def _load_cpi(self, years) -> pd.DataFrame:
        df = pd.read_csv(self.cpi_path, low_memory=False)
        df = df[df["Year"].isin(years)]
        df["Value"] = pd.to_numeric(df["Value"], errors="coerce").fillna(0.0)
        return df

    def _load_weather(self, years) -> pd.DataFrame:
        df = pd.read_csv(self.weather_pop_path, low_memory=False)
        df = df[df["Year"].isin(years)]
        for col in ["Annual precipitation", "Average surface temperature", "Population"]:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)
        return df

    def _build_climate_rolling(self, weather_df: pd.DataFrame) -> dict:
        result = {}
        for yr in self.years:
            window_yrs = list(range(yr - 10, yr))
            sub = weather_df[weather_df["Year"].isin(window_yrs)]
            precip_mean = np.zeros(self.n_countries, dtype=np.float32)
            precip_std  = np.ones(self.n_countries, dtype=np.float32)
            temp_mean   = np.zeros(self.n_countries, dtype=np.float32)
            temp_std    = np.ones(self.n_countries, dtype=np.float32)
            for i, c in enumerate(self.countries):
                c_sub = sub[sub["Area"] == c]
                if len(c_sub) > 1:
                    precip_mean[i] = float(c_sub["Annual precipitation"].mean())
                    precip_std[i]  = float(c_sub["Annual precipitation"].std()) or 1.0
                    temp_mean[i]   = float(c_sub["Average surface temperature"].mean())
                    temp_std[i]    = float(c_sub["Average surface temperature"].std()) or 1.0
            result[yr] = {"precip_mean": precip_mean, "precip_std": precip_std,
                          "temp_mean": temp_mean, "temp_std": temp_std}
        return result

    def get_inference_window(self, target_year: int):
        """Builds the temporal window [target_year-WS, target_year-1] for inference."""
        window_years = list(range(target_year - self.window_size, target_year))
        
        trade_df = self._load_trade(window_years)
        prod_df = self._load_production(window_years)
        ppi_df = self._load_ppi(window_years)
        cpi_df = self._load_cpi(window_years)
        weather_df = self._load_weather(window_years)
        
        feats, adjs, edges = [], [], []
        for yr in window_years:
            A, E3 = self._build_adj(trade_df, yr)
            X = self._build_features(prod_df, ppi_df, cpi_df, weather_df, trade_df, yr)
            
            adjs.append(torch.tensor(A, dtype=torch.float32))
            edges.append(torch.tensor(E3, dtype=torch.float32))
            feats.append(torch.tensor(_zscore(X), dtype=torch.float32))

        # Channel 3: Temporal persistence
        DECAY = 1.0
        for t in range(len(adjs)):
            lb = adjs[max(0, t - self.window_size + 1) : t + 1]
            W_size = len(lb)
            raw_w = torch.tensor([math.exp(-DECAY * (W_size - 1 - k)) for k in range(W_size)], dtype=torch.float32)
            raw_w = raw_w / raw_w.sum()
            persist = (torch.stack(lb, dim=0) * raw_w.view(-1, 1, 1)).sum(dim=0)
            edges[t] = torch.cat([edges[t], persist.unsqueeze(-1)], dim=-1)

        climate_stats = [self.climate_rolling.get(yr, {"precip_mean": np.zeros(self.n_countries), "precip_std": np.ones(self.n_countries), "temp_mean": np.zeros(self.n_countries), "temp_std": np.ones(self.n_countries)}) for yr in window_years]
        
        return feats, adjs, edges, climate_stats

    def _build_adj(self, trade_df, yr):
        N = self.n_countries
        idx = self.country_to_idx
        A = np.zeros((N, N), dtype=np.float32)
        imp_val = np.zeros((N, N), dtype=np.float32)
        exp_val = np.zeros((N, N), dtype=np.float32)
        
        yr_df = trade_df[trade_df["Year"] == yr]
        for _, row in yr_df.iterrows():
            r, p = str(row["Reporter Countries"]).strip(), str(row["Partner Countries"]).strip()
            if r in idx and p in idx:
                val = float(row["Value"])
                if row["Element"] == "Import quantity" and val > 0:
                    A[idx[r], idx[p]] = 1.0
                elif row["Element"] == "Import value":
                    imp_val[idx[r], idx[p]] += val
                elif row["Element"] == "Export value":
                    exp_val[idx[p], idx[r]] += val # importer, exporter

        row_sums = imp_val.sum(axis=1, keepdims=True).clip(min=1e-9)
        imp_share = imp_val / row_sums
        col_sums = exp_val.sum(axis=0, keepdims=True).clip(min=1e-9)
        exp_share = exp_val / col_sums
        log_vol = _log_norm(imp_val)
        
        return A, np.stack([imp_share, exp_share, log_vol], axis=-1)

    def _build_features(self, prod_df, ppi_df, cpi_df, weather_df, trade_df, yr):
        N = self.n_countries
        X = np.zeros((N, 11), dtype=np.float32)
        
        yr_prod = prod_df[prod_df["Year"] == yr]
        for element, col_idx in [("Production", 0), ("Yield", 1), ("Area harvested", 2)]:
            sub = yr_prod[yr_prod["Element"] == element].set_index("Area")["Value"]
            for i, c in enumerate(self.countries):
                X[i, col_idx] = float(sub.get(c, 0.0))

        yr_ppi = ppi_df[ppi_df["Year"] == yr].set_index("Area")["Value"]
        raw_ppis = np.array([float(yr_ppi.get(c, 0.0)) for c in self.countries])
        mean_ppi = float(raw_ppis[raw_ppis > 0].mean()) if (raw_ppis > 0).any() else 1.0
        X[:, 3] = raw_ppis / (mean_ppi + 1e-9)

        yr_cpi = cpi_df[cpi_df["Year"] == yr]
        food_cpi = yr_cpi[yr_cpi["Item"].str.contains("Food Indices", na=False)].set_index("Area")["Value"]
        food_inf = yr_cpi[yr_cpi["Item"].str.strip() == "Food price inflation"].set_index("Area")["Value"]
        
        yr_weather = weather_df[weather_df["Year"] == yr].set_index("Area")
        
        for i, c in enumerate(self.countries):
            X[i, 4] = float(food_cpi.get(c, 0.0))
            X[i, 5] = float(food_inf.get(c, 0.0))
            if c in yr_weather.index:
                X[i, 6] = float(yr_weather.at[c, "Annual precipitation"])
                X[i, 7] = float(yr_weather.at[c, "Average surface temperature"])
                X[i, 8] = float(yr_weather.at[c, "Population"])
            
            X[i, 9] = X[i, 0] / (X[i, 8] + 1.0) # Production surplus proxy

        # Climate anomaly
        cs = self.climate_rolling.get(yr, None)
        if cs:
            for i in range(N):
                zp = (X[i, 6] - cs["precip_mean"][i]) / (cs["precip_std"][i] + 1e-6)
                zt = (X[i, 7] - cs["temp_mean"][i])   / (cs["temp_std"][i]   + 1e-6)
                X[i, 10] = float(np.tanh(np.sqrt(zp**2 + zt**2)))
        
        return X
