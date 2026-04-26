import pandas as pd
import os

files = [
    "filtered_trade.csv",
    "filtered_production.csv",
    "filtered_producerprices.csv",
    "filtered_consumerpriceindex.csv",
    "merged_weather_population.csv"
]

def trim_csv(filename, min_year=2018):
    if not os.path.exists(filename):
        print(f"Skipping {filename}: Not found")
        return
    
    print(f"Trimming {filename}...")
    # Load in chunks if very large
    if filename == "filtered_trade.csv":
        # Handle the 1.3GB file in chunks to avoid memory errors
        chunks = []
        for chunk in pd.read_csv(filename, chunksize=100000):
            chunks.append(chunk[chunk['Year'] >= min_year])
        df = pd.concat(chunks)
    else:
        df = pd.read_csv(filename)
        if 'Year' in df.columns:
            df = df[df['Year'] >= min_year]
    
    df.to_csv(filename, index=False)
    print(f"Done. New size: {os.path.getsize(filename) / 1024 / 1024:.2f} MB")

if __name__ == "__main__":
    for f in files:
        trim_csv(f)
