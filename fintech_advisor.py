import os
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq
load_dotenv()
MY_API_KEY=os.getenv("GROQ_API_KEY")
client = Groq(api_key=MY_API_KEY)
model="openai/gpt-oss-120b"
def get_ai_suggestion(
    age,
    income,
    home_ownership,
    emp_length,
    loan_intent,
    loan_grade,
    loan_amnt,
    loan_int_rate,
    default_on_file,
    cred_hist_length,
    probability,
    top_shap_drivers,
):
    if probability >= 0.70:
        risk_level = "High"
    elif probability >= 0.35:   
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    loan_percent_income = (loan_amnt / max(income, 1)) * 100

    prompt = f"""
### i) Role
You are a Senior FinTech Credit Underwriter and empathetic Financial Advisor for India. Your domain is credit risk assessment, responsible lending, debt-to-income optimization, and credit score improvement.

### ii) Task
Analyze the loan applicant's financial profile, LightGBM default probability (optimal threshold 35%), and top SHAP risk drivers below, identify their primary risk triggers, and generate personalized, actionable financial advice.

### iii) Constraints (Boundaries)
- Keep the advice practical, objective, and strictly based on the provided financial metrics; do not assume unstated assets or liabilities.
- Do not guarantee loan approval or give regulated tax/investment advice.
- Do not use Markdown tables.
- Give each section enough detail to explain the reasoning and provide useful next steps; do not impose a short bullet limit.
- If Risk Level is High, include a clear caution against predatory high-interest borrowing and suggest safer restructuring.

### iv) Output Format
Respond strictly in Markdown using these exact headings:
## 📊 Credit Risk & SHAP Analysis
## 💰 Loan & Debt-to-Income Optimization
## 📈 Credit Profile & Eligibility Improvement
## 🏦 Underwriter Lending Conditions
## ⚠️ Risk Precautions & Red Flags
## 💡 Advisor's Quick Recommendation

### v) Detail and usefulness
- Write a thorough, personalized report with 4 substantive bullet points under EACH of the six required headings.
- Each bullet should use 2–3 complete sentences to explain how the applicant's actual inputs or SHAP drivers support the point and give a practical next step.
- Do not merge sections, skip a section, or reduce the report to a short summary. Avoid repeating the same recommendation across sections.
- Stay strictly within the supplied facts. Do not invent loan tenure, EMI, expenses, assets, liabilities, credit utilization, lender policies, or outcomes; label any suggested target as an estimate and explain its basis.
- Keep recommendations responsible and realistic. If a detail cannot be calculated from the supplied data, say what additional information would be needed rather than guessing.

### vi) Fallback
If the input values are invalid, missing, or out of range (e.g., negative income, negative loan amount, age under 18, or probability outside 0–1), do not generate advice—simply print: "Invalid or unrelated input data. Please provide valid loan applicant financial metrics."

---
### Current User Input to Analyze:
- Age: {age}
- Annual Income: ${income:,}
- Home Ownership: {home_ownership}
- Employment Length: {emp_length} years
- Loan Intent: {loan_intent}
- Loan Grade: {loan_grade}
- Requested Loan Amount: ${loan_amnt:,} ({loan_percent_income:.1f}% of income)
- Interest Rate: {loan_int_rate}%
- Historical Default on File: {default_on_file}
- Credit History Length: {cred_hist_length} years
- Default Risk Probability: {probability:.1%} (Decision Threshold: 35.0%)
- Risk Level: {risk_level}
- Top SHAP Risk Drivers: {top_shap_drivers}
"""
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are a senior Fintech Credit Underwritter and empathetic Financial Advisor."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.4,
        stream=True,
    )
    full_text = ""
    for chunk in completion:
        content = chunk.choices[0].delta.content or ""
        print(content, end="", flush=True)
        full_text += content
    print()
    return full_text


if __name__ == "__main__":
    get_ai_suggestion(
        age=25,
        income=42000,
        home_ownership="RENT",
        emp_length=2.0,
        loan_intent="MEDICAL",
        loan_grade="C",
        loan_amnt=13000,
        loan_int_rate=13.8,
        default_on_file="N",
        cred_hist_length=3,
        probability=0.64,
        top_shap_drivers="loan_percent_income (+0.74), loan_grade (+0.48), person_home_ownership_RENT (+0.29)",
    )
