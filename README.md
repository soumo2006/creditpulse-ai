# CreditPulse AI

Mobile-first credit risk and loan underwriting demo built with React, Vite, Tailwind CSS, FastAPI, LightGBM, SHAP, and the Groq-powered financial advisor.

## Project structure

- `backend/` — FastAPI prediction and SHAP API
- `frontend/` — React mobile-app interface
- `credit_risk_lgb_bundle.pkl` — trained model bundle required by the API
- `fintech_advisor.py` — supplied financial advisor integration

## Local development

Create a root `.env` file from `.env.example` and set `GROQ_API_KEY`. Install backend requirements into your Python environment, then start the API from the project root:

```powershell
python -m pip install -r backend/requirements.txt
python -m uvicorn main:app --app-dir backend --reload
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend dev server uses `http://localhost:8000` as its default API URL. Set `VITE_API_BASE_URL` when the API runs elsewhere.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the Render API and Vercel frontend setup. Keep `.env` and all API keys out of Git.
