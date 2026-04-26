export interface Opportunity {
  partner: string;
  confidence: string;
  reason: string;
}

export interface PredictionResponse {
  year: number;
  crop?: string;
  prediction: {
    link_probability: number;
    trade_volume: number;
    unit: string;
    source?: string;
    target?: string;
    bilateral?: {
      link_probability: number;
      trade_volume: number;
      unit: string;
    };
  };
  opportunities?: Opportunity[];
  strategy?: string;
}

// Hugging Face Space endpoint — matches @api.post("/predict") in app.py
const HF_API_URL = process.env.NEXT_PUBLIC_MODEL_API_URL || "https://parthmis06-food-trade-prediction.hf.space/predict";

export async function getTradePrediction(
  year: number,
  crop: string,
  sourceCountry?: string,
  targetCountry?: string
): Promise<PredictionResponse> {
  const response = await fetch(HF_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      year,
      crop,
      source_country: sourceCountry,
      target_country: targetCountry,
    }),
  });

  if (!response.ok) {
    let errorMsg = `API error: ${response.status} ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData && errData.detail) {
        errorMsg += ` - ${errData.detail}`;
      }
    } catch (_) {
      // ignore JSON parse errors
    }
    throw new Error(errorMsg);
  }

  return await response.json();
}
