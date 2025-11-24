# Employee Attrition Prediction API

## Quick Start

1. Install dependencies:

```powershell
cd backend
python -m pip install -r requirements.txt
```

2. Run the API server:

```powershell
python api.py
```

3. Endpoints:
- GET /health — check server and model status
- GET /features — get feature list and metadata
- POST /predict — send employee data JSON for prediction
- POST /train — retrain model (optional)

See the root endpoint `/` for API documentation and example request format.
