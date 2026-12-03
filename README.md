<div align="center">

# ◈ CreditPulse AI

### Explainable credit underwriting, built for the next generation of finance.

**Score risk. Understand the drivers. Make better-informed lending decisions.**

[![Live Repository](https://img.shields.io/badge/GitHub-Public-181717?style=for-the-badge&logo=github)](https://github.com/soumo2006/creditpulse-ai)
[![React](https://img.shields.io/badge/React-18-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)

</div>

---

CreditPulse AI is a mobile-first credit-risk and loan-underwriting experience. It combines a trained **LightGBM** classifier with **SHAP** explanations and a **Groq-powered** financial-advisor report, wrapped in a polished fintech interface.

> **Built as a decision-support demo:** model outputs are not a lending decision. Final approvals require appropriate human and regulatory review.

## ✨ At a glance

- **A premium, mobile-first app shell** with a welcome screen, quick demo, and focused Assess, Risk & SHAP, and AI Advisor views.
- **Instant risk scoring** from applicant and loan details using the bundled, trained LightGBM model.
- **Understandable explanations** with ranked SHAP factors, their feature values, and whether each factor increases or decreases the model's risk score.
- **Personalized advisory insights** generated from the applicant profile, predicted probability, and top SHAP drivers.
- **A polished downloadable PDF report** containing the submitted profile, model assessment, SHAP factors, and complete advisor guidance.
- **A clear decision-support rubric** calibrated to the model's `0.35` threshold.
- **Deployment-ready configuration** for a Render API and Vercel frontend.

## 🧭 How it works

1. **Enter an applicant profile** — age, income, employment, credit history, loan details, and categorical lending attributes.
2. **Get a model assessment** — the API aligns encoded features to the model's expected 18-feature schema and calculates default probability.
3. **Explore the explanation** — review the leading SHAP drivers and their direction of impact.
4. **Read the advisor report** — view a tailored, structured advisory generated with Groq.

## 📊 Decision-support bands

| Model probability | Risk tier | Suggested handling |
|---|---|---|
| `< 35%` | 🟢 Low | Auto-approve eligible |
| `35% – 69%` | 🟡 Moderate | Manual underwriter review |
| `≥ 70%` | 🔴 High | High default alert / decline |

These are application display bands, not a substitute for lender policy or an authorized credit decision.

## 🧰 Built with

| Frontend | Backend & ML | Hosting |
|---|---|---|
| React 18 + Vite | Python + FastAPI | Vercel (frontend) |
| Tailwind CSS | LightGBM + joblib | Render (API) |
| Recharts + Lucide | SHAP TreeExplainer | |
| React Markdown | Groq advisor integration | |

## 🗂️ Project layout

```text
.
├── backend/
│   ├── main.py                 # Prediction, SHAP, and health endpoints
│   └── requirements.txt
├── frontend/
│   ├── src/                    # React application and styles
│   ├── package.json
│   └── vercel.json
├── credit_risk_lgb_bundle.pkl  # Trained model, feature schema, threshold
├── fintech_advisor.py          # Groq-powered advisory integration
├── render.yaml                 # Render Blueprint
├── DEPLOYMENT.md               # Render + Vercel setup
└── .env.example                # Local environment variable template
```

## 🚀 Run locally

### Prerequisites

- Python 3.12
- Node.js and npm
- A Groq API key for AI-advisor reports

### 1. Configure the API key

From the project root, copy `.env.example` to `.env` and add your key:

```dotenv
GROQ_API_KEY=your_groq_api_key
```

Keep `.env` private. It is excluded from Git.

### 2. Start the FastAPI backend

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
python -m uvicorn main:app --app-dir backend --reload
```

The API starts at `http://localhost:8000`. Check `http://localhost:8000/api/health` for a health response or open `http://localhost:8000/docs` to explore the API.

### 3. Start the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (typically `http://localhost:5173`). To use a non-default API URL, set `VITE_API_BASE_URL` in the frontend environment before starting or building the app.

## 🔌 API

### `GET /api/health`

Returns the backend health status.

### `POST /api/analyze`

Accepts a JSON applicant profile:

```json
{
  "person_age": 30,
  "person_income": 75000,
  "person_home_ownership": "RENT",
  "person_emp_length": 5,
  "loan_intent": "PERSONAL",
  "loan_grade": "B",
  "loan_amnt": 12000,
  "loan_int_rate": 11.5,
  "cb_person_default_on_file": "N",
  "cb_person_cred_hist_length": 8
}
```

The response includes the probability, risk tier, loan-to-income ratio, ranked SHAP drivers, and advisor Markdown. The interactive API reference is available at `/docs` while the backend is running.

## ☁️ Deploy

Deployment walkthrough: **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

At a glance:

1. Deploy the repository root as a Render Blueprint using `render.yaml`.
2. Set `GROQ_API_KEY` and the deployed frontend origin in Render's `FRONTEND_ORIGINS`.
3. Import the repository in Vercel with `frontend/` as the root directory.
4. Set `VITE_API_BASE_URL` to the Render service base URL and redeploy.

Never put private keys in frontend environment variables or commit them to the repository.

## 🔐 Responsible use

CreditPulse AI is an educational and decision-support application. Its predictions and AI-generated text can be inaccurate, incomplete, or unsuitable for a particular applicant. Do not use this demo as the sole basis for a credit decision. Review applicable laws, fairness requirements, data privacy obligations, model limitations, and human oversight requirements before any real-world use.

## 📄 License

No license is currently specified. Unless a license is added, standard copyright protections apply; please contact the repository owner before reuse or redistribution.

---

<div align="center">

**CreditPulse AI** · Explainable insights for more thoughtful underwriting.

</div>
