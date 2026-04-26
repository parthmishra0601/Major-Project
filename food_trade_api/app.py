from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import torch
import numpy as np
from model import EnhancedIVGAE_TAMA
from dataset import FoodTradeDataset
import os
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

api = FastAPI(title="Food Trade Prediction API")

# Global variables
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
N_FEAT = 11
N_COUNTRIES = 49  # Standardized for the trained model
MODEL = EnhancedIVGAE_TAMA(n_feat=N_FEAT, n_countries=N_COUNTRIES).to(DEVICE)

# Load weights
WEIGHTS_PATH = "model_weights.pt"
if os.path.exists(WEIGHTS_PATH):
    logger.info(f"Loading weights from {WEIGHTS_PATH}")
    MODEL.load_state_dict(torch.load(WEIGHTS_PATH, map_location=DEVICE))
else:
    logger.warning(f"No weights found at {WEIGHTS_PATH}, using random initialization.")

# CRITICAL: Force entire model to float32 to prevent double/float mismatch
MODEL = MODEL.float()
MODEL.eval()

# Initialize dataset cache
DATASETS = {}

class PredictionRequest(BaseModel):
    year: int
    crop: str = "Maize (corn)"
    source_country: str = None
    target_country: str = None

@api.get("/")
def read_root():
    return {
        "status": "online",
        "model": "Enhanced IVGAE-TAMA v6.1",
        "device": str(DEVICE),
        "weights_loaded": os.path.exists(WEIGHTS_PATH)
    }

@api.post("/predict")
async def predict(request: PredictionRequest):
    try:
        crop = request.crop
        if crop not in DATASETS:
            logger.info(f"Initializing dataset for {crop}")
            DATASETS[crop] = FoodTradeDataset(data_dir=".", crop=crop)
        
        ds = DATASETS[crop]
        if ds.n_countries == 0:
            raise HTTPException(status_code=400, detail=f"No data available for crop: {crop}")

        # Build inference window [target_year-4, target_year-1]
        feats, adjs, edges, climate_stats = ds.get_inference_window(request.year)
        
        # Force all tensors to float32 and move to device
        feat_t = [f.float().to(DEVICE) for f in feats]
        adj_t  = [a.float().to(DEVICE) for a in adjs]
        edge_t = [e.float().to(DEVICE) for e in edges]

        with torch.no_grad():
            link_logits, vol_pred, _ = MODEL(feat_t, adj_t, edge_t, climate_stats)
            probs = torch.sigmoid(link_logits)
            
            # --- AI Feature: Market Opportunity Scanner ---
            # Find trade links that DON'T exist but the model predicts with high confidence
            last_adj = adj_t[-1]
            missing_mask = (last_adj == 0).float()
            # Exclude self-loops (diagonal) — a country can't trade with itself
            diag_mask = 1.0 - torch.eye(ds.n_countries, device=link_logits.device)
            
            # Use RAW LOGITS (not sigmoid) for ranking — logits have much more variance
            opp_logits = link_logits * missing_mask * diag_mask
            # Zero out entries that aren't actually missing links
            valid_mask = missing_mask * diag_mask
            
            # Get only valid (non-zero mask) logit values for percentile calculation
            valid_logits = opp_logits[valid_mask > 0]
            
            opportunities = []
            if valid_logits.numel() > 0:
                # Normalize logits to a 0-100% scale within THIS crop's distribution
                lo = float(valid_logits.min().item())
                hi = float(valid_logits.max().item())
                spread = hi - lo if hi > lo else 1.0
                
                top_vals, top_indices = torch.topk(opp_logits.view(-1), k=min(5, int((valid_mask > 0).sum().item())))
                
                for i in range(min(3, len(top_vals))):
                    idx = top_indices[i].item()
                    row = idx // ds.n_countries
                    col = idx % ds.n_countries
                    raw_logit = float(top_vals[i].item())
                    # Percentile within this crop's prediction range
                    pct = ((raw_logit - lo) / spread) * 100.0
                    pct = max(50.0, min(99.9, pct))  # Clamp to reasonable display range
                    
                    if pct > 90:
                        reason = "Strong Temporal Alignment"
                    elif pct > 75:
                        reason = "Emerging Market Signal"
                    else:
                        reason = "Potential Growth Corridor"
                    
                    opportunities.append({
                        "partner": f"{ds.countries[row]} → {ds.countries[col]}",
                        "confidence": f"{pct:.1f}%",
                        "reason": reason
                    })

            # --- AI Feature: Strategy Advisor ---
            mean_prob = float(probs.mean().item())
            if mean_prob < 0.15:
                strategy = "Diversification Recommended — network density is low, consider expanding trade partners."
            elif mean_prob < 0.4:
                strategy = "Balanced Growth — moderate link persistence detected, focus on strengthening existing partnerships."
            else:
                strategy = "Consolidation Strategy — high link density suggests stable trade corridors. Optimize throughput."

            # If specific countries are requested, include bilateral prediction
            bilateral = None
            if request.source_country and request.target_country:
                src_idx = ds.country_to_idx.get(request.source_country)
                tgt_idx = ds.country_to_idx.get(request.target_country)
                if src_idx is not None and tgt_idx is not None:
                    bilateral = {
                        "link_probability": float(torch.sigmoid(link_logits[src_idx, tgt_idx]).item()),
                        "trade_volume": float(vol_pred[src_idx, tgt_idx].item()),
                        "unit": "tonnes"
                    }

            return {
                "year": request.year,
                "crop": crop,
                "prediction": {
                    "link_probability": mean_prob,
                    "trade_volume": float(vol_pred.mean().item()),
                    "unit": "tonnes",
                    "source": request.source_country,
                    "target": request.target_country,
                    "bilateral": bilateral
                },
                "opportunities": opportunities,
                "strategy": strategy
            }
            
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(api, host="0.0.0.0", port=7860)
