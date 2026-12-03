import io
import os
import sys
from contextlib import redirect_stdout
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
import pandas as pd
import shap
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))
load_dotenv(ROOT_DIR / ".env")

from fintech_advisor import get_ai_suggestion

BUNDLE = joblib.load(ROOT_DIR / "credit_risk_lgb_bundle.pkl")
MODEL = BUNDLE["model"]
FEATURE_NAMES = list(BUNDLE["feature_names"])
THRESHOLD = float(BUNDLE.get("threshold", 0.35))
EXPLAINER = shap.TreeExplainer(MODEL)

app = FastAPI(title="CreditPulse AI", version="1.0.0")
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5174",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ApplicantRequest(BaseModel):
    person_age: int = Field(ge=18, le=100)
    person_income: float = Field(gt=0)
    person_home_ownership: Literal["RENT", "OWN", "MORTGAGE", "OTHER"]
    person_emp_length: float = Field(ge=0, le=60)
    loan_intent: Literal[
        "PERSONAL",
        "EDUCATION",
        "MEDICAL",
        "VENTURE",
        "HOMEIMPROVEMENT",
        "DEBTCONSOLIDATION",
    ]
    loan_grade: Literal["A", "B", "C", "D", "E", "F", "G"]
    loan_amnt: float = Field(gt=0)
    loan_int_rate: float = Field(ge=0, le=100)
    cb_person_default_on_file: Literal["N", "Y"]
    cb_person_cred_hist_length: int = Field(ge=0, le=100)


def _positive_class_shap_values(values) -> np.ndarray:
    if isinstance(values, list):
        values = values[1] if len(values) > 1 else values[0]
    values = np.asarray(values)
    if values.ndim == 3:
        values = values[:, :, 1]
    if values.ndim == 2:
        values = values[0]
    return values.reshape(-1)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
def analyze(applicant: ApplicantRequest):
    loan_percent_income = round(
        applicant.loan_amnt / max(applicant.person_income, 1), 4
    )
    row = {
        "person_age": applicant.person_age,
        "person_income": applicant.person_income,
        "person_emp_length": applicant.person_emp_length,
        "loan_amnt": applicant.loan_amnt,
        "loan_int_rate": applicant.loan_int_rate,
        "loan_percent_income": loan_percent_income,
        "cb_person_cred_hist_length": applicant.cb_person_cred_hist_length,
        "loan_grade": ord(applicant.loan_grade) - ord("A"),
        "cb_person_default_on_file": int(
            applicant.cb_person_default_on_file == "Y"
        ),
    }

    categorical = pd.DataFrame(
        [
            {
                "person_home_ownership": applicant.person_home_ownership,
                "loan_intent": applicant.loan_intent,
            }
        ]
    )
    encoded = pd.get_dummies(
        categorical,
        columns=["person_home_ownership", "loan_intent"],
        dtype=int,
    )
    values = pd.DataFrame([{**row, **encoded.iloc[0].to_dict()}])
    model_input = values.reindex(columns=FEATURE_NAMES, fill_value=0)

    try:
        probability = float(MODEL.predict_proba(model_input)[0][1])
        shap_values = _positive_class_shap_values(
            EXPLAINER.shap_values(model_input)
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail="Credit risk analysis could not be completed."
        ) from exc

    risk_level = (
        "High" if probability >= 0.70 else "Moderate" if probability >= THRESHOLD else "Low"
    )
    ranked = sorted(
        zip(FEATURE_NAMES, model_input.iloc[0].tolist(), shap_values.tolist()),
        key=lambda item: abs(float(item[2])),
        reverse=True,
    )[:8]
    shap_drivers = [
        {
            "feature": feature,
            "value": float(value),
            "shap_value": float(shap_value),
            "impact_type": (
                "increases_risk" if float(shap_value) > 0 else "decreases_risk"
            ),
        }
        for feature, value, shap_value in ranked
    ]
    top_drivers = ", ".join(
        f"{feature} ({float(shap_value):+.2f})"
        for feature, _, shap_value in ranked[:3]
    )

    try:
        with redirect_stdout(io.StringIO()):
            advice = get_ai_suggestion(
                age=applicant.person_age,
                income=applicant.person_income,
                home_ownership=applicant.person_home_ownership,
                emp_length=applicant.person_emp_length,
                loan_intent=applicant.loan_intent,
                loan_grade=applicant.loan_grade,
                loan_amnt=applicant.loan_amnt,
                loan_int_rate=applicant.loan_int_rate,
                default_on_file=applicant.cb_person_default_on_file,
                cred_hist_length=applicant.cb_person_cred_hist_length,
                probability=probability,
                top_shap_drivers=top_drivers,
            )
    except Exception as exc:
        raise HTTPException(
            status_code=502, detail="AI advisory service is temporarily unavailable."
        ) from exc

    return {
        "probability": probability,
        "threshold": THRESHOLD,
        "risk_level": risk_level,
        "loan_percent_income": loan_percent_income,
        "shap_drivers": shap_drivers,
        "top_shap_drivers": top_drivers,
        "ai_advice_markdown": advice,
    }
