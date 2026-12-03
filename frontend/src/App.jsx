import { useMemo, useState } from "react";
import {
  Activity, ArrowLeft, ArrowRight, BadgeCheck, Banknote, BookOpen, BrainCircuit,
  Building2, ChevronRight, CreditCard, Download, FileText, Home, Lightbulb, LoaderCircle,
  RotateCcw, ShieldAlert, ShieldCheck, Sparkles, TrendingDown, TrendingUp, Wallet,
} from "lucide-react";
import {
  Bar, BarChart, Cell, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer,
  ReferenceLine, Tooltip, XAxis, YAxis,
} from "recharts";
import ReactMarkdown from "react-markdown";
import { downloadAssessmentReport } from "./utils/report";

const initialForm = {
  person_age: 29,
  person_income: 78000,
  person_home_ownership: "RENT",
  person_emp_length: 4,
  loan_intent: "PERSONAL",
  loan_grade: "B",
  loan_amnt: 12000,
  loan_int_rate: 11.5,
  cb_person_default_on_file: "N",
  cb_person_cred_hist_length: 6,
};

const presets = [
  { label: "Low Risk", color: "emerald", values: { ...initialForm, person_age: 37, person_income: 125000, person_home_ownership: "MORTGAGE", person_emp_length: 10, loan_intent: "HOMEIMPROVEMENT", loan_grade: "A", loan_amnt: 9000, loan_int_rate: 7.9, cb_person_default_on_file: "N", cb_person_cred_hist_length: 14 } },
  { label: "Moderate Risk", color: "amber", values: { ...initialForm, person_age: 28, person_income: 62000, person_emp_length: 3, loan_intent: "MEDICAL", loan_grade: "C", loan_amnt: 16500, loan_int_rate: 14.2, cb_person_default_on_file: "N", cb_person_cred_hist_length: 4 } },
  { label: "High Risk", color: "rose", values: { ...initialForm, person_age: 23, person_income: 36000, person_home_ownership: "RENT", person_emp_length: 1, loan_intent: "DEBTCONSOLIDATION", loan_grade: "F", loan_amnt: 19000, loan_int_rate: 19.8, cb_person_default_on_file: "Y", cb_person_cred_hist_length: 2 } },
];

const sections = [
  { title: "Credit Risk & SHAP Analysis", icon: Activity },
  { title: "Loan & Debt-to-Income Optimization", icon: Wallet },
  { title: "Credit Profile & Eligibility Improvement", icon: TrendingUp },
  { title: "Underwriter Lending Conditions", icon: Building2 },
  { title: "Risk Precautions & Red Flags", icon: ShieldAlert },
  { title: "Advisor's Quick Recommendation", icon: Lightbulb },
];

const tabs = [
  { id: "assess", label: "Assess", icon: FileText },
  { id: "risk", label: "Risk & SHAP", icon: Activity },
  { id: "advisor", label: "AI Advisor", icon: Sparkles },
];
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.DEV ? "http://localhost:8000" : "")
).replace(/\/+$/, "");

function PillGroup({ label, value, options, onChange }) {
  return (
    <div className="mt-4">
      <p className="mb-2.5 text-xs font-medium text-slate-400">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button key={option} type="button" onClick={() => onChange(option)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${value === option ? "border-mint/50 bg-mint/10 text-mint shadow-glow" : "border-line bg-[#0d1320] text-slate-400 hover:border-slate-500"}`}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange, min, max, step = 1, prefix, suffix }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-xs text-slate-400">
        {label}<span className="font-semibold text-slate-100">{prefix}{Number(value).toLocaleString()}{suffix}</span>
      </span>
      <input type="number" min={min} max={max} step={step} value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full rounded-xl border border-line bg-[#0d1320] px-3.5 py-3 text-sm text-slate-100 outline-none transition focus:border-mint/60" />
      <input aria-label={label} type="range" min={min} max={max} step={step} value={value}
        onChange={(event) => onChange(Number(event.target.value))} className="mt-2 w-full" />
    </label>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("assess");
  const [showLanding, setShowLanding] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportError, setReportError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const reset = () => {
    setForm(initialForm);
    setResult(null);
    setError("");
    setTab("assess");
  };
  const analyze = async (event, applicant = form) => {
    event?.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (!API_BASE_URL) {
        throw new Error("CreditPulse API is not configured. Set VITE_API_BASE_URL to your deployed backend URL.");
      }
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(applicant),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "Unable to analyze this application.");
      setResult({ ...payload, applicant: { ...applicant } });
      setTab("risk");
    } catch (requestError) {
      setError(requestError.message || "Could not connect to CreditPulse AI. Check that the API is running.");
      setShowLanding(false);
      setTab("assess");
    } finally {
      setLoading(false);
    }
  };
  const startAssessment = () => {
    setShowLanding(false);
    setTab("assess");
  };
  const downloadReport = async () => {
    try {
      await downloadAssessmentReport(result.applicant, result);
      setReportError("");
    } catch (downloadError) {
      setReportError(downloadError.message || "The report could not be generated. Please try again.");
    }
  };
  const runDemo = () => {
    const demoApplicant = presets[0].values;
    setForm(demoApplicant);
    setShowLanding(false);
    setTab("assess");
    analyze(null, demoApplicant);
  };
  const openGuide = () => {
    if (showLanding) {
      document.getElementById("underwriting-rules")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    else setShowLanding(true);
  };

  return (
    <main className="app-shell mx-auto min-h-screen max-w-[440px] overflow-hidden border-x border-white/[.06] bg-ink text-white shadow-[0_0_90px_rgba(0,0,0,.55)]">
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-line/80 bg-ink/95 px-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="logo-3d grid h-10 w-10 place-items-center rounded-2xl shadow-glow"><BrandMark /></div>
          <div><h1 className="text-sm font-bold tracking-tight">CreditPulse AI</h1><p className="mt-0.5 text-[10px] text-slate-500">SMARTER LENDING, CLEARER</p></div>
        </div>
        <div className="flex items-center gap-2">
          {!showLanding && <span className="rounded-full border border-line bg-panel px-2.5 py-1.5 text-[10px] font-medium text-slate-400">LightGBM <span className="text-slate-600">•</span> 0.35</span>}
          <button onClick={openGuide} className="guide-pill flex h-9 items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[.06] px-3 text-[10px] font-semibold text-mint transition hover:border-mint/40 hover:bg-mint/[.1]">
            <BookOpen size={13} />Rules / Guide
          </button>
          <button aria-label="Reset assessment" onClick={reset} className="grid h-9 w-9 place-items-center rounded-xl border border-line text-slate-400 hover:text-white"><RotateCcw size={15} /></button>
        </div>
      </header>

      <div key={showLanding ? "landing" : "workspace"} className={`app-transition min-h-[calc(100vh-76px)] px-5 pt-5 ${showLanding ? "pb-8" : "pb-28"}`}>
        {showLanding ? <Landing onStart={startAssessment} onDemo={runDemo} loading={loading} error={error} /> : <>
          {tab === "assess" && <Assess form={form} update={update} analyze={analyze} loading={loading} error={error} setForm={setForm} />}
          {tab === "risk" && <Risk result={result} setTab={setTab} />}
          {tab === "advisor" && <Advisor result={result} setTab={setTab} onDownload={downloadReport} downloadError={reportError} />}
        </>}
      </div>

      {!showLanding && <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[440px] -translate-x-1/2 border-t border-line bg-[#0b0f19]/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 backdrop-blur-2xl">
        <div className="grid grid-cols-3">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return <button key={id} onClick={() => setTab(id)} className={`flex flex-col items-center gap-1 py-1.5 text-[10px] font-medium transition ${active ? "text-mint" : "text-slate-500"}`}>
              <span className={`grid h-8 w-12 place-items-center rounded-xl ${active ? "bg-mint/10" : ""}`}><Icon size={18} strokeWidth={active ? 2.4 : 1.8} /></span>{label}
            </button>;
          })}
        </div>
      </nav>}
    </main>
  );
}

function BrandMark() {
  return (
    <svg
      aria-label="CreditPulse AI logo"
      className="brand-mark"
      role="img"
      viewBox="0 0 40 40"
      fill="none"
    >
      <defs>
        <linearGradient id="brand-pulse-gradient" x1="7" y1="20" x2="34" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C4B5FD" />
          <stop offset="1" stopColor="#58D9FF" />
        </linearGradient>
      </defs>
      <path d="M18 8h-2a12 12 0 1 0 0 24h2" stroke="white" strokeOpacity=".88" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22 32V8h4a8 8 0 0 1 0 16h-4" stroke="white" strokeOpacity=".96" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 20h7.7l2.5-4 3.6 8 3.2-5.8 2 1.8h9.8" stroke="url(#brand-pulse-gradient)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Landing({ onStart, onDemo, loading, error }) {
  const steps = [
    { number: "01", title: "Input Profile", detail: "Enter 10 core applicant & loan metrics.", icon: FileText },
    { number: "02", title: "ML + SHAP Engine", detail: "Instant probability with feature impact bars.", icon: BrainCircuit },
    { number: "03", title: "GenAI Underwriter", detail: "Tailored lending conditions & risk-mitigation steps.", icon: Sparkles },
  ];
  return (
    <div className="landing-content">
      <section className="hero-panel depth-card relative overflow-hidden rounded-[28px] border border-mint/15 p-5">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="relative z-10">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
            <div className="shield-pulse grid h-12 w-12 place-items-center rounded-[17px] border border-mint/30 bg-mint/[.1] text-mint">
              <ShieldCheck size={25} strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-mint">CreditPulse AI</p>
              <p className="mt-1 text-[10px] text-slate-500">TRUST, WITH TRANSPARENCY</p>
            </div>
            </div>
            <span className="model-ready-badge flex items-center gap-1.5 rounded-full border border-mint/15 bg-mint/[.06] px-2.5 py-1.5 text-[8px] font-bold tracking-[.12em] text-mint/90">
              <i className="live-dot h-1.5 w-1.5 rounded-full bg-mint" /> MODEL READY
            </span>
          </div>
          <h2 className="hero-headline max-w-[340px] text-[31px] font-semibold leading-[1.13] tracking-[-.045em]">
            Explainable AI Credit Underwriting <span className="hero-headline-accent">in Seconds</span>
          </h2>
          <p className="mt-3 max-w-[350px] text-[12px] leading-relaxed text-slate-400">
            Real-time LightGBM risk scoring, transparent SHAP attribution, and personalized GenAI financial guidance.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button onClick={onStart} className="primary-3d flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-mint px-3 text-[11px] font-bold text-ink">
              Start Risk Assessment <ArrowRight size={15} />
            </button>
            <button onClick={onDemo} disabled={loading} className="demo-ghost flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/[.035] px-3 text-[11px] font-semibold text-slate-200 transition hover:border-mint/30 hover:bg-mint/[.06] disabled:opacity-60">
              {loading ? <><LoaderCircle size={14} className="animate-spin" /> Analyzing</> : <>Try Demo Profile <Sparkles size={14} className="text-mint" /></>}
            </button>
          </div>
          {error && <p role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-400/[.08] px-3 py-2 text-[11px] leading-relaxed text-rose-300">{error}</p>}
        </div>
      </section>

      <section className="signal-strip mt-3 grid grid-cols-3 gap-2" aria-label="Model highlights">
        <div className="signal-tile rounded-2xl border border-white/[.07] bg-white/[.025] px-3 py-3">
          <span className="block text-[18px] font-semibold tracking-[-.04em] text-white">35<span className="text-mint">%</span></span>
          <span className="mt-1 block text-[8px] font-medium uppercase tracking-[.12em] text-slate-500">Decision line</span>
        </div>
        <div className="signal-tile rounded-2xl border border-white/[.07] bg-white/[.025] px-3 py-3">
          <span className="block text-[18px] font-semibold tracking-[-.04em] text-white">08</span>
          <span className="mt-1 block text-[8px] font-medium uppercase tracking-[.12em] text-slate-500">SHAP drivers</span>
        </div>
        <div className="signal-tile rounded-2xl border border-white/[.07] bg-white/[.025] px-3 py-3">
          <span className="block text-[18px] font-semibold tracking-[-.04em] text-white">03</span>
          <span className="mt-1 block text-[8px] font-medium uppercase tracking-[.12em] text-slate-500">Risk tiers</span>
        </div>
      </section>

      <section id="underwriting-rules" className="rules-panel depth-card mt-4 scroll-mt-24 rounded-[24px] border border-white/[.08] p-4">
        <div className="mb-3.5 flex items-center justify-between">
          <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-mint">Decision framework</p><h3 className="mt-1 text-sm font-semibold">Underwriting rules</h3></div>
          <span className="rounded-full border border-white/[.08] bg-white/[.035] px-2.5 py-1 text-[9px] text-slate-400">35% OPTIMAL THRESHOLD</span>
        </div>
        <div className="space-y-2">
          <RuleRow color="low" badge="🟢" title="Low Risk" threshold="< 35% Default Prob" decision="Auto-Approve Eligible" detail="Strong repayment capacity & healthy debt-to-income ratio." />
          <RuleRow color="moderate" badge="🟡" title="Moderate Risk" threshold="35% – 69%" decision="Manual Underwriter Review" detail="Borderline profile; actionable restructuring advised." />
          <RuleRow color="high" badge="🔴" title="High Risk" threshold="≥ 70%" decision="High Default Alert / Decline" detail="Elevated credit exposure or historical default risk." />
        </div>
      </section>

      <section className="mt-5">
        <div className="mb-3 flex items-end justify-between">
          <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-mint">Simple by design</p><h3 className="mt-1 text-sm font-semibold">How it works</h3></div>
          <span className="text-[10px] text-slate-600">3 STEPS</span>
        </div>
        <div className="space-y-2">
          {steps.map(({ number, title, detail, icon: Icon }) => <div key={number} className="step-pill flex items-center gap-3 rounded-2xl border border-white/[.07] bg-white/[.025] px-3 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-mint/15 bg-mint/[.07] text-mint"><Icon size={16} /></span>
            <div className="min-w-0 flex-1"><div className="flex items-baseline gap-1.5"><span className="text-[9px] font-bold tracking-wider text-mint/80">{number}.</span><h4 className="text-[11px] font-semibold text-slate-100">{title}</h4></div><p className="mt-1 text-[10px] leading-relaxed text-slate-500">{detail}</p></div>
            <ChevronRight size={14} className="shrink-0 text-slate-700" />
          </div>)}
        </div>
      </section>

      <footer className="landing-footer mt-5 border-t border-white/[.07] pt-4">
        <div className="flex flex-wrap gap-1.5">
          {["LightGBM (18 Features)", "SHAP TreeExplainer", "Groq LLM Advisor"].map((item) => <span key={item} className="tech-pill rounded-full border border-white/[.08] bg-white/[.025] px-2.5 py-1.5 text-[9px] font-medium text-slate-400">{item}</span>)}
        </div>
        <p className="mt-3 text-[9px] leading-relaxed text-slate-600">
          Decision-support underwriting engine. Final credit approvals remain subject to regulatory and human review.
        </p>
      </footer>
    </div>
  );
}

function RuleRow({ color, badge, title, threshold, decision, detail }) {
  return (
    <div className={`rule-row rule-${color} rounded-2xl border px-3 py-3`}>
      <div className="flex items-start gap-2.5">
        <span className="pt-0.5 text-sm">{badge}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <h4 className="text-[11px] font-bold text-slate-100">{title}</h4>
            <span className="text-[9px] font-medium text-slate-400">{threshold}</span>
          </div>
          <p className="mt-1 text-[10px] font-semibold text-slate-200">{decision}</p>
          <p className="mt-0.5 text-[9px] leading-relaxed text-slate-500">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function Assess({ form, update, analyze, loading, error, setForm }) {
  return (
    <div className="animate-in">
      <div className="mb-5">
        <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-mint"><Sparkles size={12} /> AI underwriting workspace</p>
        <h2 className="text-[26px] font-bold tracking-tight">Assess an applicant</h2>
        <p className="mt-1 text-sm text-slate-400">A clearer view of credit risk, in seconds.</p>
      </div>
      <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {presets.map((preset) => <button key={preset.label} onClick={() => setForm(preset.values)}
          className={`demo-chip shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${preset.color === "emerald" ? "border-emerald-500/20 bg-emerald-500/[.08] text-emerald-300" : preset.color === "amber" ? "border-amber-400/20 bg-amber-400/[.08] text-amber-300" : "border-rose-400/20 bg-rose-400/[.08] text-rose-300"}`}>
          <span className="mr-1.5">{preset.color === "emerald" ? "🟢" : preset.color === "amber" ? "🟡" : "🔴"}</span>{preset.label}
        </button>)}
      </div>

      <form onSubmit={analyze} className="space-y-3">
        <section className="depth-card assess-card rounded-2xl border border-line bg-panel/80 p-4">
          <div className="mb-4 flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-400/10 text-indigo-300"><Home size={16} /></span><div><h3 className="text-sm font-semibold">Applicant profile</h3><p className="text-[10px] text-slate-500">The person behind the application</p></div></div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Age" value={form.person_age} min={18} max={100} onChange={(v) => update("person_age", v)} suffix=" yrs" />
            <NumberField label="Annual income" value={form.person_income} min={1000} max={500000} step={1000} onChange={(v) => update("person_income", v)} prefix="$" />
            <NumberField label="Employment length" value={form.person_emp_length} min={0} max={50} step={0.5} onChange={(v) => update("person_emp_length", v)} suffix=" yrs" />
            <NumberField label="Credit history" value={form.cb_person_cred_hist_length} min={0} max={40} onChange={(v) => update("cb_person_cred_hist_length", v)} suffix=" yrs" />
          </div>
          <PillGroup label="Home ownership" value={form.person_home_ownership} options={["RENT", "OWN", "MORTGAGE", "OTHER"]} onChange={(v) => update("person_home_ownership", v)} />
          <PillGroup label="Past default on file" value={form.cb_person_default_on_file} options={["N", "Y"]} onChange={(v) => update("cb_person_default_on_file", v)} />
        </section>

        <section className="depth-card assess-card rounded-2xl border border-line bg-panel/80 p-4">
          <div className="mb-1 flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-mint/10 text-mint"><CreditCard size={16} /></span><div><h3 className="text-sm font-semibold">Loan details</h3><p className="text-[10px] text-slate-500">Amount, purpose and pricing</p></div></div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Loan amount" value={form.loan_amnt} min={500} max={100000} step={500} onChange={(v) => update("loan_amnt", v)} prefix="$" />
            <NumberField label="Interest rate" value={form.loan_int_rate} min={0} max={40} step={0.1} onChange={(v) => update("loan_int_rate", v)} suffix="%" />
          </div>
          <PillGroup label="Loan grade" value={form.loan_grade} options={["A", "B", "C", "D", "E", "F", "G"]} onChange={(v) => update("loan_grade", v)} />
          <PillGroup label="Loan intent" value={form.loan_intent} options={["PERSONAL", "EDUCATION", "MEDICAL", "VENTURE", "HOMEIMPROVEMENT", "DEBTCONSOLIDATION"]} onChange={(v) => update("loan_intent", v)} />
        </section>

        <section className="depth-card dti-card flex items-center justify-between rounded-2xl border border-line bg-panel/80 px-4 py-3.5">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-300/10 text-amber-300"><Banknote size={17} /></span><div><p className="text-xs font-medium text-slate-400">Loan-to-income ratio</p><p className="mt-0.5 text-[10px] text-slate-500">Requested amount / annual income</p></div></div>
          <span className="text-sm font-bold text-white">{((form.loan_amnt / Math.max(form.person_income, 1)) * 100).toFixed(1)}%</span>
        </section>
        {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[.08] px-3.5 py-3 text-xs leading-relaxed text-rose-300">{error}</div>}
        <button disabled={loading} type="submit" className="primary-3d flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-mint text-sm font-bold text-ink shadow-glow transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70">
          {loading ? <><LoaderCircle size={18} className="animate-spin" /> Analyzing applicant...</> : <>Analyze Credit Risk <ArrowRight size={17} /></>}
        </button>
        <p className="pb-2 text-center text-[10px] text-slate-600">Decision support only · Not a lending decision</p>
      </form>
    </div>
  );
}

function Risk({ result, setTab }) {
  if (!result) return <EmptyState title="Your risk snapshot" body="Submit an applicant assessment to explore the risk score and its key drivers." icon={Activity} action="Assess applicant" onClick={() => setTab("assess")} />;
  const riskColor = result.risk_level === "High" ? "#fb7185" : result.risk_level === "Moderate" ? "#fbbf24" : "#66e3b4";
  const percent = result.probability * 100;
  const chartData = [{ name: "Probability", value: percent, fill: riskColor }];
  const chartDrivers = result.shap_drivers.map((item) => ({ ...item, short: formatFeature(item.feature) }));
  const maxImpact = Math.max(...chartDrivers.map((driver) => Math.abs(driver.shap_value)), 0.001);
  return (
    <div className="animate-in">
      <div className="mb-5 flex items-center justify-between">
        <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-mint">Model explainability</p><h2 className="text-[25px] font-bold tracking-tight">Risk snapshot</h2></div>
        <span className="rounded-full border border-line bg-panel px-2.5 py-1.5 text-[10px] text-slate-400">LightGBM</span>
      </div>
      <section className="depth-card risk-card relative overflow-hidden rounded-[26px] border border-line bg-gradient-to-br from-[#182235] via-panel to-[#111723] p-5">
        <div className="absolute -right-14 -top-20 h-52 w-52 rounded-full bg-mint/[.06] blur-3xl" />
        <div className="flex items-start justify-between"><div><p className="text-xs text-slate-400">Default probability</p><p className="mt-1 text-[10px] text-slate-600">Decision threshold <span className="text-slate-300">35%</span></p></div><span className="rounded-full px-3 py-1.5 text-[10px] font-bold" style={{ backgroundColor: `${riskColor}18`, color: riskColor }}>{result.risk_level === "Low" ? "AUTO-APPROVE" : result.risk_level === "Moderate" ? "MANUAL REVIEW" : "HIGH ALERT"}</span></div>
        <div className="relative mx-auto mt-3 h-[205px] w-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart data={chartData} startAngle={90} endAngle={-270} innerRadius="76%" outerRadius="100%" barSize={15}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar background={{ fill: "#263145" }} dataKey="value" cornerRadius={12} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pb-1"><span className="text-[43px] font-bold tracking-[-.06em]">{percent.toFixed(1)}<span className="text-2xl">%</span></span><span className="mt-0.5 text-[10px] uppercase tracking-[.18em] text-slate-500">Probability</span></div>
        </div>
        <div className="flex items-center justify-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: riskColor }} /><span className="text-xs font-semibold" style={{ color: riskColor }}>{result.risk_level} risk</span>
          <span className="mx-1 h-3 w-px bg-line" /><span className="rounded-full border border-white/[.07] bg-white/[.03] px-2.5 py-1 text-[10px] text-slate-300">DTI { (result.loan_percent_income * 100).toFixed(1) }%</span>
        </div>
      </section>

      <div className="mb-3 mt-6 flex items-end justify-between"><div><h3 className="text-sm font-bold">What shaped this score</h3><p className="mt-1 text-[11px] text-slate-500">Top factors by model impact</p></div><span className="text-[10px] text-slate-600">SHAP</span></div>
      <section className="depth-card chart-card rounded-2xl border border-line bg-panel/70 p-3.5">
        <div className="h-[210px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartDrivers.slice(0, 6)} layout="vertical" margin={{ top: 4, right: 12, left: 3, bottom: 4 }}>
              <XAxis type="number" hide domain={[-maxImpact * 1.1, maxImpact * 1.1]} />
              <YAxis type="category" dataKey="short" width={104} tick={{ fill: "#aab4c5", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,.025)" }} contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 12, color: "#F9FAFB", fontSize: 11 }} itemStyle={{ color: "#F9FAFB" }} labelStyle={{ color: "#F9FAFB" }} formatter={(value) => [Number(value).toFixed(3), "SHAP impact"]} />
              <ReferenceLine x={0} stroke="#526078" strokeDasharray="3 3" />
              <Bar dataKey="shap_value" radius={5} barSize={15}>
                {chartDrivers.slice(0, 6).map((entry) => <Cell key={entry.feature} fill={entry.shap_value >= 0 ? "#fb7185" : "#66e3b4"} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-1 space-y-2">
          {chartDrivers.map((driver) => <div key={driver.feature} className="rounded-xl bg-[#0d1320] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate text-xs text-slate-300">{driver.short}</span>
              <span className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold ${driver.shap_value >= 0 ? "text-rose-300" : "text-emerald-300"}`}>
                {driver.shap_value >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {driver.shap_value >= 0 ? "+" : ""}{driver.shap_value.toFixed(3)}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800" role="img" aria-label={`${driver.short} SHAP impact: ${driver.shap_value >= 0 ? "increases" : "decreases"} risk by ${Math.abs(driver.shap_value).toFixed(3)}`}>
              <div
                className={`h-full rounded-full ${driver.shap_value >= 0 ? "bg-rose-400" : "bg-emerald-400"}`}
                style={{ width: `${Math.max(3, (Math.abs(driver.shap_value) / maxImpact) * 100)}%` }}
              />
            </div>
            <p className={`mt-1 text-[9px] ${driver.shap_value >= 0 ? "text-rose-300/70" : "text-emerald-300/70"}`}>
              {driver.shap_value >= 0 ? "Increases risk" : "Decreases risk"}
            </p>
          </div>)}
        </div>
        <div className="mt-3 flex items-center gap-3 border-t border-line pt-3 text-[10px] text-slate-500"><span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-rose-400" />Increases risk</span><span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-mint" />Decreases risk</span></div>
      </section>
      <button onClick={() => setTab("advisor")} className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border border-mint/20 bg-mint/[.08] py-4 text-sm font-semibold text-mint transition hover:bg-mint/[.13]">Read AI Advisor Report <ChevronRight size={17} /></button>
      <p className="pb-3 pt-3 text-center text-[10px] text-slate-600">SHAP explains model contributions, not causation.</p>
    </div>
  );
}

function Advisor({ result, setTab, onDownload, downloadError }) {
  const advice = result?.ai_advice_markdown || "";
  const parsed = useMemo(() => {
    const parts = advice.split(/^## /m).filter(Boolean);
    return parts.map((part) => {
      const [heading, ...body] = part.split("\n");
      return { heading: heading.replace(/^[^A-Za-z']+/, "").trim(), body: body.join("\n").trim() };
    });
  }, [advice]);
  if (!result) return <EmptyState title="Advice that makes sense" body="Run an assessment first to generate personalized insights for this applicant." icon={Sparkles} action="Start assessment" onClick={() => setTab("assess")} />;
  return (
    <div className="animate-in">
      <div className="mb-5">
        <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-mint"><Sparkles size={12} /> Personalized insights</p>
        <h2 className="text-[25px] font-bold tracking-tight">AI Advisor</h2>
        <p className="mt-1 text-sm text-slate-400">Practical next steps for this application.</p>
      </div>
      <div className="mb-4 flex items-center gap-3 rounded-2xl border border-mint/15 bg-mint/[.06] p-3.5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint"><BadgeCheck size={19} /></div>
        <div className="min-w-0 flex-1"><p className="text-xs font-semibold">Underwriting snapshot</p><p className="mt-1 text-[10px] text-slate-400">{result.risk_level} risk · {(result.probability * 100).toFixed(1)}% default probability</p></div>
        <button aria-label="Back to risk overview" onClick={() => setTab("risk")} className="text-slate-500 hover:text-mint"><ArrowLeft size={17} /></button>
      </div>
      {parsed.length ? <div className="space-y-3">
        {parsed.map((section, index) => {
          const Icon = sections[index]?.icon || Lightbulb;
          return <article key={`${section.heading}-${index}`} className="depth-card markdown-card rounded-2xl border border-line bg-panel/80 p-4">
            <div className="mb-3 flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-mint/[.08] text-mint"><Icon size={16} /></span><h3 className="text-xs font-semibold leading-snug text-slate-100">{section.heading}</h3></div>
            <ReactMarkdown>{section.body}</ReactMarkdown>
          </article>;
        })}
      </div> : <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-slate-300">No advisory content was returned. Please run the assessment again.</div>}
      <button onClick={() => setTab("assess")} className="primary-3d mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-mint py-4 text-sm font-bold text-ink shadow-glow">Re-assess Applicant <ArrowRight size={17} /></button>
      <p className="pb-3 pt-3 text-center text-[10px] text-slate-600">AI-generated guidance · Review before making lending decisions</p>
      {downloadError && <p role="alert" className="mb-3 rounded-xl border border-rose-400/20 bg-rose-400/[.08] px-3 py-2.5 text-xs leading-relaxed text-rose-300">{downloadError}</p>}
      <button onClick={onDownload} className="download-report flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-mint/20 bg-white/[.035] py-3.5 text-sm font-semibold text-slate-100 transition hover:border-mint/40 hover:bg-mint/[.06]">
        <Download size={17} className="text-mint" />Download full PDF report
      </button>
    </div>
  );
}

function EmptyState({ title, body, icon: Icon, action, onClick }) {
  return <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
    <span className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] border border-mint/15 bg-mint/[.07] text-mint"><Icon size={26} /></span>
    <h2 className="text-xl font-bold">{title}</h2><p className="mt-2 max-w-[270px] text-sm leading-relaxed text-slate-400">{body}</p>
    <button onClick={onClick} className="mt-6 flex items-center gap-2 rounded-xl bg-mint px-5 py-3 text-sm font-semibold text-ink">{action}<ArrowRight size={16} /></button>
  </div>;
}

function formatFeature(feature) {
  const labels = {
    person_age: "Applicant age",
    person_income: "Annual income",
    person_emp_length: "Employment length",
    loan_amnt: "Loan amount",
    loan_int_rate: "Interest rate",
    loan_percent_income: "Loan-to-income",
    cb_person_cred_hist_length: "Credit history",
    cb_person_default_on_file: "Past default",
    loan_grade: "Loan grade",
  };
  if (labels[feature]) return labels[feature];
  if (feature.startsWith("person_home_ownership_")) return `Home: ${feature.replace("person_home_ownership_", "")}`;
  if (feature.startsWith("loan_intent_")) return `Purpose: ${feature.replace("loan_intent_", "").replaceAll("_", " ")}`;
  return feature.replaceAll("_", " ");
}

export default App;
