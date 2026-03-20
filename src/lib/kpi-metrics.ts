import type { KpiCard } from "@/data/dashboardData";
import type { DerivedMetric } from "@/lib/report";

function parseCount(value: string): number | null {
  const cleaned = value.replace(/,/g, "").trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function parsePercent(value: string): number | null {
  const match = value.match(/(-?\d+(?:\.\d+)?)\s*%/);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}

// Returns money in Lakh INR (₹Lakh)
function parseInrToLakh(value: string): number | null {
  const v = value.replace(/,/g, "").trim();

  // Plain rupees like ₹185000
  const rupeesMatch = v.match(/₹\s*(\d+(?:\.\d+)?)(?!\s*(Cr|Lakh))/i);
  if (rupeesMatch) {
    const rupees = Number(rupeesMatch[1]);
    if (!Number.isFinite(rupees)) return null;
    return rupees / 100000;
  }

  const lakhMatch = v.match(/₹\s*(\d+(?:\.\d+)?)\s*Lakh/i);
  if (lakhMatch) {
    const lakh = Number(lakhMatch[1]);
    return Number.isFinite(lakh) ? lakh : null;
  }

  const crMatch = v.match(/₹\s*(\d+(?:\.\d+)?)\s*Cr/i);
  if (crMatch) {
    const cr = Number(crMatch[1]);
    return Number.isFinite(cr) ? cr * 100 : null;
  }

  return null;
}

function formatInrFromLakh(lakh: number): string {
  const rupees = Math.round(lakh * 100000);
  return `₹${rupees.toLocaleString("en-IN")}`;
}

function findKpi(kpis: KpiCard[], re: RegExp) {
  return kpis.find((k) => re.test(k.label));
}

export function buildDerivedMetrics(kpis: KpiCard[], focusLabel?: string): DerivedMetric[] {
  const claims = findKpi(kpis, /claims/i);
  const cost = findKpi(kpis, /\bcost\b/i);
  const supplier = findKpi(kpis, /supplier attributable/i);
  const recoverable = findKpi(kpis, /recoverable/i);
  const recovered = findKpi(kpis, /amount recovered/i);
  const failureRate = findKpi(kpis, /failure rate/i);
  const reliability = findKpi(kpis, /reliability score/i);

  const claimsN = claims ? parseCount(claims.value) : null;
  const costLakh = cost ? parseInrToLakh(cost.value) : null;
  const supplierLakh = supplier ? parseInrToLakh(supplier.value) : null;
  const recoverableLakh = recoverable ? parseInrToLakh(recoverable.value) : null;
  const recoveredLakh = recovered ? parseInrToLakh(recovered.value) : null;
  const failurePct = failureRate ? parsePercent(failureRate.value) : null;
  const reliabilityPct = reliability ? parsePercent(reliability.value) : null;

  const out: DerivedMetric[] = [];

  if (claimsN && costLakh !== null) {
    const lakhPerClaim = costLakh / Math.max(1, claimsN);
    out.push({
      label: "Cost per claim",
      value: formatInrFromLakh(lakhPerClaim),
      note: "Warranty cost divided by claim count",
    });
  }

  if (supplierLakh !== null && costLakh !== null && costLakh > 0) {
    const pct = (supplierLakh / costLakh) * 100;
    out.push({
      label: "Supplier-attributable share",
      value: `${pct.toFixed(0)}%`,
      note: "Supplier attributable / total cost",
    });
  }

  if (recoverableLakh !== null && costLakh !== null && costLakh > 0) {
    const pct = (recoverableLakh / costLakh) * 100;
    out.push({
      label: "Recoverable share",
      value: `${pct.toFixed(0)}%`,
      note: "Recoverable / total cost",
    });
  }

  if (recoveredLakh !== null && recoverableLakh !== null && recoverableLakh > 0) {
    const pct = (recoveredLakh / recoverableLakh) * 100;
    out.push({
      label: "Recovery conversion",
      value: `${pct.toFixed(0)}%`,
      note: "Recovered / recoverable",
    });
  }

  if (costLakh !== null && recoveredLakh !== null) {
    const netLakh = Math.max(0, costLakh - recoveredLakh);
    out.push({
      label: "Net exposure (est.)",
      value: `${netLakh >= 100 ? `₹${(netLakh / 100).toFixed(1)} Cr` : `₹${netLakh.toFixed(0)} Lakh`}`,
      note: "Total cost minus recovered",
    });
  }

  if (failurePct !== null || reliabilityPct !== null) {
    const risk = Math.round(
      Math.min(
        100,
        Math.max(
          0,
          (failurePct ?? 0) * 6 + (reliabilityPct !== null ? (100 - reliabilityPct) : 0) * 0.8,
        ),
      ),
    );
    out.push({
      label: "Risk score (derived)",
      value: `${risk}/100`,
      note: "Heuristic from failure rate and reliability",
    });
  }

  if (focusLabel) {
    out.push({
      label: "KPI focus",
      value: focusLabel,
      note: "This report highlights the selected KPI",
    });
  }

  return out;
}
