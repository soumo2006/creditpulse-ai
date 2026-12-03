const COLORS = {
  ink: [17, 24, 39],
  muted: [100, 116, 139],
  line: [226, 232, 240],
  soft: [248, 250, 252],
  violet: [109, 76, 195],
  cyan: [14, 165, 233],
  low: [5, 150, 105],
  moderate: [217, 119, 6],
  high: [225, 29, 72],
};

const FIELD_LABELS = [
  ["person_age", "Applicant age", (value) => `${value} years`],
  ["person_income", "Annual income", formatCurrency],
  ["person_home_ownership", "Home ownership", humanize],
  ["person_emp_length", "Employment length", (value) => `${value} years`],
  ["loan_intent", "Loan purpose", humanize],
  ["loan_grade", "Loan grade", (value) => value],
  ["loan_amnt", "Requested loan", formatCurrency],
  ["loan_int_rate", "Interest rate", (value) => `${value}%`],
  ["cb_person_default_on_file", "Previous default on file", (value) => value === "Y" ? "Yes" : "No"],
  ["cb_person_cred_hist_length", "Credit history", (value) => `${value} years`],
];

function formatCurrency(value) {
  return `$${Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function humanize(value) {
  return String(value).toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeText(value) {
  return String(value)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/₹/g, "INR ")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/<[^>]*>/g, "")
    .trim();
}

function formatFeature(feature) {
  const labels = {
    loan_percent_income: "Loan-to-income ratio",
    loan_grade: "Loan grade",
    person_age: "Applicant age",
    person_income: "Annual income",
    person_emp_length: "Employment length",
    loan_amnt: "Loan amount",
    loan_int_rate: "Interest rate",
    cb_person_default_on_file: "Previous default on file",
    cb_person_cred_hist_length: "Credit history length",
  };
  if (labels[feature]) return labels[feature];
  return feature
    .replace(/^person_home_ownership_/, "Home ownership: ")
    .replace(/^loan_intent_/, "Loan purpose: ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatFeatureValue(feature, value) {
  if (feature === "loan_percent_income") return `${(Number(value) * 100).toFixed(1)}%`;
  if (feature.startsWith("person_home_ownership_")) return Number(value) ? "Selected" : "Not selected";
  if (feature.startsWith("loan_intent_")) return Number(value) ? "Selected" : "Not selected";
  if (feature === "person_income" || feature === "loan_amnt") return formatCurrency(value);
  if (feature === "loan_int_rate") return `${Number(value).toFixed(1)}%`;
  if (feature === "person_emp_length" || feature === "cb_person_cred_hist_length") return `${value} yrs`;
  if (feature === "cb_person_default_on_file") return Number(value) ? "Yes" : "No";
  if (feature === "loan_grade") return String.fromCharCode(65 + Number(value));
  return Number.isFinite(Number(value)) ? String(Number(value).toFixed(2)).replace(/\.?0+$/, "") : String(value);
}

function advisorSections(markdown) {
  const sections = String(markdown || "").split(/^##\s+/m).filter(Boolean).map((part) => {
    const [heading, ...body] = part.split("\n");
    return { heading: normalizeText(heading), body: body.join("\n").trim() };
  });
  return sections.length ? sections : [{ heading: "AI Advisor Report", body: String(markdown || "") }];
}

export async function downloadAssessmentReport(applicant, result) {
  if (!applicant || !result) {
    throw new Error("Run an assessment before downloading its report.");
  }

  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 17;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 18;
  const riskColor = result.risk_level === "High"
    ? COLORS.high
    : result.risk_level === "Moderate" ? COLORS.moderate : COLORS.low;
  let y = 0;

  const drawPageHeader = (firstPage = false) => {
    if (firstPage) {
      pdf.setFillColor(...COLORS.ink);
      pdf.rect(0, 0, pageWidth, 45, "F");
      pdf.setFillColor(...COLORS.violet);
      pdf.circle(margin + 4, 17, 4, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.text("CP", margin + 4, 18, { align: "center" });
      pdf.setFontSize(10);
      pdf.text("CREDITPULSE AI", margin + 12, 18);
      pdf.setTextColor(186, 230, 253);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.text("CREDIT RISK & UNDERWRITING REPORT", margin, 31);
      pdf.setTextColor(203, 213, 225);
      pdf.text("Prepared " + new Date().toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }), pageWidth - margin, 18, { align: "right" });
      pdf.setTextColor(...COLORS.ink);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.text("Applicant assessment", margin, 61);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(...COLORS.muted);
      pdf.setFontSize(9);
      pdf.text("Model output, explanation, and personalized advisory", margin, 67);
      y = 76;
    } else {
      pdf.setFillColor(...COLORS.ink);
      pdf.rect(0, 0, pageWidth, 12, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.text("CREDITPULSE AI  |  APPLICANT ASSESSMENT", margin, 8);
      pdf.setTextColor(...COLORS.ink);
      y = 21;
    }
  };

  const addPage = () => {
    pdf.addPage();
    drawPageHeader();
  };

  const ensureSpace = (height) => {
    if (y + height > bottomLimit) addPage();
  };

  const drawSectionTitle = (title) => {
    ensureSpace(13);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...COLORS.violet);
    pdf.setFontSize(8);
    pdf.text(title.toUpperCase(), margin, y);
    pdf.setDrawColor(...COLORS.line);
    pdf.setLineWidth(0.35);
    pdf.line(margin, y + 2.5, pageWidth - margin, y + 2.5);
    y += 9;
  };

  drawPageHeader(true);

  const probability = `${(result.probability * 100).toFixed(1)}%`;
  pdf.setFillColor(...COLORS.soft);
  pdf.setDrawColor(...COLORS.line);
  pdf.roundedRect(margin, y, contentWidth, 34, 3, 3, "FD");
  pdf.setFillColor(...riskColor);
  pdf.roundedRect(margin, y, 2.5, 34, 1, 1, "F");
  pdf.setTextColor(...COLORS.muted);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8);
  pdf.text("DEFAULT PROBABILITY", margin + 7, y + 8);
  pdf.setTextColor(...riskColor);
  pdf.setFontSize(21);
  pdf.text(probability, margin + 7, y + 19);
  pdf.setFontSize(9);
  pdf.text(`${result.risk_level} risk`, margin + 7, y + 27);
  pdf.setTextColor(...COLORS.ink);
  pdf.setFontSize(8);
  pdf.text("Decision threshold", margin + 90, y + 9);
  pdf.setFont("helvetica", "bold");
  pdf.text(`${((result.threshold ?? 0.35) * 100).toFixed(0)}%`, margin + 90, y + 15);
  pdf.setFont("helvetica", "normal");
  pdf.text("Loan-to-income ratio", margin + 125, y + 9);
  pdf.setFont("helvetica", "bold");
  pdf.text(`${(result.loan_percent_income * 100).toFixed(1)}%`, margin + 125, y + 15);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...COLORS.muted);
  pdf.setFontSize(7);
  pdf.text("Decision-support output only", margin + 90, y + 26);
  y += 42;

  drawSectionTitle("Applicant & loan profile");
  const cellGap = 4;
  const cellWidth = (contentWidth - cellGap) / 2;
  const cellHeight = 16;
  FIELD_LABELS.forEach(([key, label, formatter], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * (cellWidth + cellGap);
    const cellY = y + row * (cellHeight + 2);
    pdf.setFillColor(...COLORS.soft);
    pdf.setDrawColor(...COLORS.line);
    pdf.roundedRect(x, cellY, cellWidth, cellHeight, 2, 2, "FD");
    pdf.setTextColor(...COLORS.muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.text(label, x + 3, cellY + 5.5);
    pdf.setTextColor(...COLORS.ink);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text(String(formatter(applicant[key])), x + 3, cellY + 12);
  });
  y += 5 * (cellHeight + 2) + 4;

  drawSectionTitle("Top SHAP factors");
  pdf.setFillColor(...COLORS.ink);
  pdf.roundedRect(margin, y - 2, contentWidth, 8, 1.5, 1.5, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(6.5);
  pdf.text("FACTOR", margin + 3, y + 3);
  pdf.text("VALUE", margin + 93, y + 3);
  pdf.text("SHAP", margin + 119, y + 3);
  pdf.text("DIRECTION", margin + 140, y + 3);
  y += 9;

  (result.shap_drivers || []).forEach((driver, index) => {
    ensureSpace(9);
    if (index % 2 === 0) {
      pdf.setFillColor(...COLORS.soft);
      pdf.rect(margin, y - 3.5, contentWidth, 8, "F");
    }
    const increases = Number(driver.shap_value) >= 0;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.setTextColor(...COLORS.ink);
    pdf.text(pdf.splitTextToSize(formatFeature(driver.feature), 83)[0], margin + 3, y + 1);
    pdf.setTextColor(...COLORS.muted);
    pdf.text(formatFeatureValue(driver.feature, driver.value), margin + 93, y + 1);
    pdf.setTextColor(...(increases ? COLORS.high : COLORS.low));
    pdf.text(`${increases ? "+" : ""}${Number(driver.shap_value).toFixed(3)}`, margin + 119, y + 1);
    pdf.setFontSize(6.5);
    pdf.text(increases ? "Increases risk" : "Decreases risk", margin + 140, y + 1);
    y += 8;
  });
  y += 5;

  drawSectionTitle("AI financial advisor report");
  advisorSections(result.ai_advice_markdown).forEach((section) => {
    ensureSpace(12);
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...COLORS.ink);
    pdf.setFontSize(10);
    const headingLines = pdf.splitTextToSize(section.heading || "Advisor insight", contentWidth);
    headingLines.forEach((line) => {
      ensureSpace(7);
      pdf.text(line, margin, y);
      y += 5;
    });
    pdf.setDrawColor(...COLORS.cyan);
    pdf.setLineWidth(0.8);
    pdf.line(margin, y - 1.5, margin + 13, y - 1.5);
    y += 2;

    section.body.split(/\r?\n/).forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line) {
        y += 1.5;
        return;
      }

      const subheading = line.match(/^###\s+(.+)/);
      if (subheading) {
        ensureSpace(8);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(...COLORS.violet);
        pdf.text(normalizeText(subheading[1]), margin, y + 3);
        y += 7;
        return;
      }

      const bullet = line.match(/^(?:[-*+]|\d+[.)])\s+(.+)/);
      const text = normalizeText(bullet ? bullet[1] : line.replace(/^>\s*/, ""));
      if (!text) return;
      const indent = bullet ? 5 : 0;
      const wrapped = pdf.splitTextToSize(text, contentWidth - indent);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(51, 65, 85);
      wrapped.forEach((wrappedLine, lineIndex) => {
        ensureSpace(5);
        if (bullet && lineIndex === 0) {
          pdf.setFillColor(...COLORS.cyan);
          pdf.circle(margin + 1.3, y + 1, 0.65, "F");
        }
        pdf.text(wrappedLine, margin + indent, y + 2);
        y += 4.5;
      });
      y += 1;
    });
    y += 3;
  });

  ensureSpace(27);
  pdf.setFillColor(245, 243, 255);
  pdf.roundedRect(margin, y, contentWidth, 23, 2.5, 2.5, "F");
  pdf.setTextColor(...COLORS.violet);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(7.5);
  pdf.text("IMPORTANT - DECISION-SUPPORT REPORT", margin + 4, y + 6);
  pdf.setTextColor(71, 85, 105);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(7);
  const disclaimer = "Model estimates and AI-generated guidance may be incomplete or inaccurate. This report is not a credit decision and should not be used as the sole basis for lending. Final decisions require qualified human and regulatory review.";
  pdf.splitTextToSize(disclaimer, contentWidth - 8).forEach((line, index) => {
    pdf.text(line, margin + 4, y + 11 + index * 3.4);
  });

  const pageCount = pdf.internal.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor(...COLORS.line);
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    pdf.setTextColor(...COLORS.muted);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7);
    pdf.text("CreditPulse AI  |  Confidential applicant information", margin, pageHeight - 8);
    pdf.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 8, { align: "right" });
  }

  pdf.save(`creditpulse-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
