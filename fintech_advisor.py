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

### v) One-Shot Example
Example Input: Age: 24, Income: $36,000/yr, Home: RENT, Emp Length: 1.5 yrs, Intent: DEBTCONSOLIDATION, Grade: D, Loan: $12,000 (33.3% of income), Interest: 16.5%, Past Default: Y, Credit History: 2 yrs, Default Risk: 78.5% (High), Top SHAP Drivers: loan_percent_income (+0.85), loan_grade (+0.62), person_income (+0.41).
Example Output:
## 📊 Credit Risk & SHAP Analysis
- Your **78.5% (High)** default risk is primarily driven by a heavy loan-to-income burden (33.3%) and a high-risk loan grade (D).
- Limited credit history (2 years) combined with a past default record further pushes the risk score well above the 35% threshold.
## 💰 Loan & Debt-to-Income Optimization
- Reduce the requested loan principal from $12,000 to around **$7,500–$9,000** to bring your loan-to-income ratio under the safer 25% mark.
- Opting for a slightly longer repayment tenure can lower monthly EMI pressure and improve repayment stability.
## 📈 Credit Profile & Eligibility Improvement
- Maintain 100% on-time repayments on existing obligations for the next 6–12 months to offset your past default flag.
- Keep credit utilization below 30% and avoid applying for multiple unsecured loans simultaneously.
## 🏦 Underwriter Lending Conditions
- Unsecured approval is not recommended at the current amount and grade; require a creditworthy co-applicant or collateral security.
- Re-evaluate application after 6 months of clean payment history or upon reducing requested principal by 30%.
## ⚠️ Risk Precautions & Red Flags
- Avoid taking high-interest short-term loans (above 16% APR) to pay off existing debt, as this can trigger a debt trap.
- Ensure emergency savings cover at least 3 months of EMIs before taking on new debt.
## 💡 Advisor's Quick Recommendation
- Lower your requested loan amount to $8,500 or less before reapplying.
- Add a salaried co-applicant with a strong credit history to secure a better loan grade and lower interest rate.
- Automate all current bill payments to build an uninterrupted 6-month clean repayment streak.

### vi) Detail and usefulness
- Write a thorough, personalized report with about 3–5 substantive bullets in each section when the supplied information supports them.
- Explain how the applicant's actual inputs and SHAP drivers relate to each recommendation, then give a practical next step.
- Use a few clear sentences per bullet where useful. Avoid generic filler, repeated advice, and unsupported assumptions; do not invent loan tenure, EMI, expenses, assets, liabilities, or lender policies that were not provided.
- Treat the one-shot example as a format example, not a limit on the depth of the response.

### vii) Fallback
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
