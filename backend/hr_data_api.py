from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

# Load CSV ONCE
df = pd.read_csv('./dataset/HR_Analytics.csv')

app = FastAPI(title="HR Data API", version="1.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "name": "HR Data API",
        "status": "running",
        "total_records": len(df),
        "endpoints": {
            "GET /health": "Health check",
            "GET /data": "Get all data",
            "GET /data/csv": "Get data as JSON (for ML)",
            "GET /columns": "Get column info"
        }
    }

@app.get("/health")
def health():
    return {"status": "healthy", "total_records": len(df)}

@app.get("/data")
def get_all_data(limit: int = Query(None)):
    """Get all HR data"""
    data = df.head(limit) if limit else df
    return {
        "total": len(df),
        "returned": len(data),
        "data": data.to_dict(orient='records')
    }

@app.get("/data/csv")
def get_csv_as_json():
    """Get complete dataset as JSON (for model training)"""
    return df.to_dict(orient='records')

@app.get("/columns")
def get_columns():
    """Get column information"""
    return {
        "columns": df.columns.tolist(),
        "count": len(df.columns),
        "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()}
    }

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*80)
    print("Starting HR Data API")
    print("="*80)
    print("\nData API will be available at: http://localhost:8000")
    print("\nEndpoints:")
    print(" GET / - API documentation & status")
    print(" GET /health - Health check")
    print(" GET /data - Get all data")
    print(" GET /data/csv - Get data for ML training")
    print(" GET /columns - Get column information")
    print("\n" + "="*80 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)
