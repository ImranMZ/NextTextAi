from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from services.predictor import get_predictor

app = FastAPI(
    title="Next Text Predictor AI",
    description="A machine-learnt text predictor trained on custom datasets",
    version="1.0.0"
)

# Enable CORS for the premium glassy frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    text: str
    num_suggestions: int = 3

class PredictResponse(BaseModel):
    prediction: str
    suggestions: list[str]

@app.get("/")
async def root():
    return {"message": "Next Text Predictor AI API is running", "status": "online"}

@app.post("/api/predict", response_model=PredictResponse)
async def predict(request: PredictRequest):
    text = request.text.strip()
    if not text:
        return PredictResponse(prediction="", suggestions=[])
    
    try:
        predictor = get_predictor()
        suggestions = predictor.predict(text, num_predictions=request.num_suggestions)
        
        prediction = suggestions[0] if suggestions else ""
        return PredictResponse(prediction=prediction, suggestions=suggestions)
    except Exception as e:
        print(f"Prediction error: {e}")
        # Fallback to simple logic if model fails
        return PredictResponse(prediction="", suggestions=[])

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
