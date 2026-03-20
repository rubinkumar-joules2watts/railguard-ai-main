export const KPI_DATA = [
  { label: "Total Warranty Claims", value: "12,540", trend: "+12% YoY", color: "text-foreground" },
  { label: "Total Warranty Cost", value: "₹4.8 Cr", trend: "+8% QoQ", color: "text-foreground" },
  { label: "Supplier Attributable", value: "₹2.1 Cr", trend: "43% of total", color: "text-loss" },
  { label: "Recoverable from Vendors", value: "₹1.5 Cr", trend: "Actionable", color: "text-rail" },
  { label: "Amount Recovered", value: "₹92 Lakh", trend: "61% recovered", color: "text-recovery" },
  { label: "Loss Minimized", value: "61%", trend: "Target: 75%", color: "text-recovery" },
];

export const VENDOR_TYPES = [
  "All",
  "Brake Systems",
  "Traction & Motors",
  "Electronics",
  "Cooling & HVAC",
  "Bogies & Suspension",
] as const;

export type VendorType = typeof VENDOR_TYPES[number];

type VendorDirectoryEntry = {
  name: string;
  type: Exclude<VendorType, "All">;
  component: string;
  baselineRate: number; // percent
  baselineScore: number; // 0-100
  baselineCostLakh: number; // ₹ Lakh
};

const VENDOR_DIRECTORY: VendorDirectoryEntry[] = [
  { name: "Bharat Rail Components", type: "Brake Systems", component: "Brake Valves", baselineRate: 8.2, baselineScore: 71, baselineCostLakh: 110 },
  { name: "Kavach Pneumatics", type: "Brake Systems", component: "Air Compressors", baselineRate: 6.1, baselineScore: 77, baselineCostLakh: 64 },
  { name: "Sudarshan Friction Works", type: "Brake Systems", component: "Brake Pads", baselineRate: 4.3, baselineScore: 84, baselineCostLakh: 39 },
  { name: "Pragati Hose & Couplings", type: "Brake Systems", component: "Hoses & Couplers", baselineRate: 3.6, baselineScore: 87, baselineCostLakh: 28 },

  { name: "Shakti Motors Pvt Ltd", type: "Traction & Motors", component: "Traction Motors", baselineRate: 3.1, baselineScore: 89, baselineCostLakh: 42 },
  { name: "Deccan Drive Systems", type: "Traction & Motors", component: "Gearboxes", baselineRate: 3.8, baselineScore: 86, baselineCostLakh: 33 },
  { name: "Nimbus Bearings", type: "Traction & Motors", component: "Bearings", baselineRate: 4.6, baselineScore: 82, baselineCostLakh: 47 },
  { name: "Vajra Power Electronics", type: "Traction & Motors", component: "Inverters", baselineRate: 2.7, baselineScore: 92, baselineCostLakh: 29 },

  { name: "Aryan Electronics", type: "Electronics", component: "Control PCBs", baselineRate: 5.4, baselineScore: 81, baselineCostLakh: 63 },
  { name: "Saffron Signal Labs", type: "Electronics", component: "Signal Modules", baselineRate: 4.2, baselineScore: 85, baselineCostLakh: 36 },
  { name: "Indus Sensorics", type: "Electronics", component: "Sensors", baselineRate: 3.4, baselineScore: 88, baselineCostLakh: 22 },
  { name: "Narmada Harnesses", type: "Electronics", component: "Wiring Harness", baselineRate: 2.9, baselineScore: 90, baselineCostLakh: 18 },

  { name: "Triveni Industrial Systems", type: "Cooling & HVAC", component: "Cooling Systems", baselineRate: 2.2, baselineScore: 93, baselineCostLakh: 18 },
  { name: "Ganga Thermal Solutions", type: "Cooling & HVAC", component: "Heat Exchangers", baselineRate: 3.0, baselineScore: 89, baselineCostLakh: 21 },
  { name: "Suryodaya Radiators", type: "Cooling & HVAC", component: "Radiators", baselineRate: 3.7, baselineScore: 86, baselineCostLakh: 24 },
  { name: "Konkan HVAC Pvt Ltd", type: "Cooling & HVAC", component: "HVAC Units", baselineRate: 4.1, baselineScore: 83, baselineCostLakh: 27 },

  { name: "Vindhya Suspension", type: "Bogies & Suspension", component: "Suspension Springs", baselineRate: 4.0, baselineScore: 84, baselineCostLakh: 26 },
  { name: "Satpura Bogie Works", type: "Bogies & Suspension", component: "Bogie Frames", baselineRate: 2.4, baselineScore: 92, baselineCostLakh: 15 },
  { name: "Utkal Wheelsets", type: "Bogies & Suspension", component: "Wheelsets", baselineRate: 3.2, baselineScore: 88, baselineCostLakh: 19 },
  { name: "Kosi Dampers", type: "Bogies & Suspension", component: "Dampers", baselineRate: 3.9, baselineScore: 85, baselineCostLakh: 23 },
];

const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"] as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function random() {
    t += 0x6D2B79F5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

export function seedFromParts(...parts: Array<string | number | undefined | null>) {
  const text = parts.filter((p) => p !== undefined && p !== null).join("|");
  return xmur3(text)();
}

function randBetween(rng: () => number, min: number, max: number) {
  return min + (max - min) * rng();
}

function randInt(rng: () => number, min: number, max: number) {
  return Math.floor(randBetween(rng, min, max + 1));
}

function pickN<T>(rng: () => number, items: T[], n: number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function formatInrLakhCr(lakh: number) {
  if (lakh >= 100) return `₹${(lakh / 100).toFixed(lakh >= 250 ? 0 : 1)} Cr`;
  return `₹${Math.round(lakh)} Lakh`;
}

function toShortVendorName(name: string) {
  const parts = name.replace(/Pvt\s+Ltd|Private\s+Limited|Limited|Systems|Components/gi, "").trim().split(/\s+/);
  const short = parts.slice(0, 2).join(" ");
  return short.length > 14 ? short.slice(0, 14) : short;
}

function directoryForType(type: VendorType) {
  if (type === "All") return VENDOR_DIRECTORY;
  return VENDOR_DIRECTORY.filter((v) => v.type === type);
}

function getVendorEntryByName(name: string) {
  return VENDOR_DIRECTORY.find((v) => v.name === name) ?? null;
}

export type ClaimStatus = "Under Review" | "Vendor Liable" | "Approved";
export type ClaimSeverity = "Low" | "Medium" | "High";

export type ClaimRecord = {
  id: string;
  model: string;
  component: string;
  failure: string;
  vendor: string;
  vendorType: Exclude<VendorType, "All">;
  fiscalMonth: typeof MONTHS[number];
  costInr: number;
  status: ClaimStatus;
  recoverableInr: number;
  recoveredInr: number;
  slaBreachDays: number;
  severity: ClaimSeverity;
};

export type ClaimRow = {
  id: string;
  model: string;
  component: string;
  failure: string;
  vendor: string;
  cost: string;
  status: ClaimStatus;
};

function formatInrRupees(amountInr: number) {
  return `₹${Math.round(amountInr).toLocaleString("en-IN")}`;
}

function monthIndex(month: typeof MONTHS[number]) {
  return MONTHS.indexOf(month);
}

function sum(nums: number[]) {
  return nums.reduce((a, b) => a + b, 0);
}

function average(nums: number[]) {
  if (nums.length === 0) return 0;
  return sum(nums) / nums.length;
}

const CLAIM_MODELS = [
  "WAP-7",
  "WAG-9",
  "WDG-4G",
  "WAP-5",
  "WDM-3A",
  "EMU Coach",
  "Evolution Series",
  "ES43ACi",
  "Freight Control Unit",
] as const;

const FAILURE_MODES: Record<string, string[]> = {
  "Brake Valves": ["Pressure Leak", "Seal Degradation", "Valve Sticking", "Sensor Drift"],
  "Air Compressors": ["Overheat Trip", "Oil Leakage", "Pressure Drop", "Bearing Wear"],
  "Brake Pads": ["Premature Wear", "Cracking", "Glazing", "Uneven Contact"],
  "Hoses & Couplers": ["Coupler Crack", "Hose Burst", "Joint Leakage", "Clamp Failure"],
  "Traction Motors": ["Overheating", "Insulation Breakdown", "Bearing Wear", "Rotor Imbalance"],
  Gearboxes: ["Tooth Wear", "Oil Contamination", "Backlash", "Seal Failure"],
  Bearings: ["Spalling", "Pitting", "Lubrication Loss", "Overload"],
  Inverters: ["IGBT Failure", "Overcurrent", "Thermal Runaway", "Control Fault"],
  "Control PCBs": ["Circuit Failure", "Short Circuit", "Cold Solder", "Connector Burn"],
  "Signal Modules": ["Signal Loss", "Noise Burst", "Firmware Fault", "Relay Failure"],
  Sensors: ["Signal Drift", "Calibration Loss", "Intermittent Open", "Water Ingress"],
  "Wiring Harness": ["Connector Burn", "Insulation Cut", "Loose Crimp", "Corrosion"],
  "Cooling Systems": ["Coolant Leak", "Pump Failure", "Fan Trip", "Low Flow"],
  "Heat Exchangers": ["Fouling", "Leakage", "Crack", "Thermal Stress"],
  Radiators: ["Crack", "Leakage", "Fin Damage", "Blockage"],
  "HVAC Units": ["Compressor Trip", "Cooling Loss", "Refrigerant Leak", "Controller Fault"],
  "Suspension Springs": ["Fatigue", "Fracture", "Sagging", "Seat Wear"],
  "Bogie Frames": ["Weld Crack", "Alignment Drift", "Fatigue", "Corrosion"],
  Wheelsets: ["Spalling", "Flats", "Crack", "Out-of-round"],
  Dampers: ["Oil Leak", "Seal Failure", "Damping Loss", "Rod Bend"],
};

function componentCostBandInr(component: string) {
  const c = component.toLowerCase();
  if (c.includes("traction") || c.includes("motor")) return [140_000, 320_000] as const;
  if (c.includes("gearbox") || c.includes("wheel") || c.includes("wheelset")) return [120_000, 280_000] as const;
  if (c.includes("inverter") || c.includes("pcb") || c.includes("controller") || c.includes("signal")) return [70_000, 220_000] as const;
  if (c.includes("hvac") || c.includes("cool") || c.includes("radi")) return [80_000, 240_000] as const;
  return [45_000, 190_000] as const;
}

function severityFromRng(rng: () => number): ClaimSeverity {
  const r = rng();
  if (r < 0.18) return "High";
  if (r < 0.58) return "Medium";
  return "Low";
}

function weightedRecentMonth(rng: () => number) {
  // Bias towards recent fiscal months (Jan-Mar) while still spanning the full year.
  const weights = MONTHS.map((m) => {
    const idx = monthIndex(m);
    const recency = idx >= 9 ? 2.2 : idx >= 6 ? 1.4 : 1.0; // Oct-Dec / Jan-Mar are heavier
    return recency;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let pick = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    pick -= weights[i];
    if (pick <= 0) return MONTHS[i];
  }
  return MONTHS[MONTHS.length - 1];
}

const CLAIMS_CACHE = new Map<string, ClaimRecord[]>();

function generateClaimsLedger(vendorType: VendorType, vendorName: string | null, seed: number): ClaimRecord[] {
  const key = `${vendorType}|${vendorName ?? "all"}|${seed}`;
  const cached = CLAIMS_CACHE.get(key);
  if (cached) return cached;

  const rng = mulberry32(seedFromParts("claims-ledger", vendorType, vendorName ?? "all", seed));
  const scopeEntries = vendorName
    ? (getVendorEntryByName(vendorName) ? [getVendorEntryByName(vendorName)!] : [])
    : directoryForType(vendorType);

  const claimCount = vendorName
    ? clamp(randInt(rng, 110, 220), 80, 320)
    : vendorType === "All"
      ? clamp(randInt(rng, 920, 1650), 700, 2200)
      : clamp(randInt(rng, 280, 520), 180, 900);

  const ledger: ClaimRecord[] = [];

  for (let i = 0; i < claimCount; i++) {
    const entry = scopeEntries[randInt(rng, 0, Math.max(0, scopeEntries.length - 1))] ?? VENDOR_DIRECTORY[0];
    const month = weightedRecentMonth(rng);
    const model = CLAIM_MODELS[randInt(rng, 0, CLAIM_MODELS.length - 1)];

    const failures = FAILURE_MODES[entry.component] ?? ["Field Failure", "Tolerance Issue", "Material Defect", "Assembly Defect"];
    const failure = failures[randInt(rng, 0, failures.length - 1)];

    const severity = severityFromRng(rng);
    const [minCost, maxCost] = componentCostBandInr(entry.component);
    const severityMultiplier = severity === "High" ? randBetween(rng, 1.35, 2.1) : severity === "Medium" ? randBetween(rng, 0.9, 1.35) : randBetween(rng, 0.55, 1.0);

    const costInr = Math.round(randBetween(rng, minCost, maxCost) * severityMultiplier);
    const ageBias = monthIndex(month) >= 9 ? 1.0 : monthIndex(month) >= 6 ? 0.8 : 0.55; // older claims more likely to be approved

    const pApproved = clamp(0.16 + 0.22 * ageBias, 0.12, 0.42);
    const pVendorLiable = clamp(0.18 + (entry.baselineRate / 100) * 0.55 + (severity === "High" ? 0.18 : 0), 0.12, 0.6);

    const r = rng();
    const status: ClaimStatus = r < pApproved ? "Approved" : r < pApproved + pVendorLiable ? "Vendor Liable" : "Under Review";

    const recoverableRatio = status === "Under Review" ? randBetween(rng, 0.0, 0.28) : randBetween(rng, 0.28, 0.7);
    const recoverableInr = Math.round(costInr * recoverableRatio);

    const recoveredRatio = status === "Approved" ? randBetween(rng, 0.65, 1.0) : status === "Vendor Liable" ? randBetween(rng, 0.0, 0.4) : 0;
    const recoveredInr = Math.round(recoverableInr * recoveredRatio);

    const slaBreachDays = Math.max(0, Math.round(randBetween(rng, -2, 16) + (severity === "High" ? randBetween(rng, 2, 8) : 0)));

    ledger.push({
      id: `CLM-${String(1000 + i).padStart(4, "0")}`,
      model,
      component: entry.component.replace(/s$/i, ""),
      failure,
      vendor: entry.name,
      vendorType: entry.type,
      fiscalMonth: month,
      costInr,
      status,
      recoverableInr,
      recoveredInr,
      slaBreachDays,
      severity,
    });
  }

  // Sort by recency (roughly) so the claim intake table feels current.
  ledger.sort((a, b) => monthIndex(b.fiscalMonth) - monthIndex(a.fiscalMonth));

  CLAIMS_CACHE.set(key, ledger);
  return ledger;
}

function filterLedgerForVendorType(ledger: ClaimRecord[], vendorType: VendorType) {
  if (vendorType === "All") return ledger;
  return ledger.filter((c) => c.vendorType === vendorType);
}

export function getClaimRowsForFilters(options: {
  vendorType: VendorType;
  vendorName?: string | null;
  seed: number;
  limit?: number;
}): ClaimRow[] {
  const { vendorType, vendorName = null, seed, limit = 48 } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  return filtered.slice(0, limit).map((c) => ({
    id: c.id,
    model: c.model,
    component: c.component,
    failure: c.failure,
    vendor: c.vendor,
    cost: formatInrRupees(c.costInr),
    status: c.status,
  }));
}

function computeKpisFromLedger(options: {
  vendorType: VendorType;
  vendorName?: string | null;
  seed: number;
}): { cards: KpiCard[]; totals: { claims: number; costLakh: number; attributableLakh: number; recoverableLakh: number; recoveredLakh: number } } {
  const { vendorType, vendorName = null, seed } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  const totalClaims = filtered.length;
  const totalCostInr = sum(filtered.map((c) => c.costInr));
  const totalCostLakh = totalCostInr / 100_000;

  const attributableInr = sum(filtered.filter((c) => c.status !== "Under Review").map((c) => c.costInr));
  const attributableLakh = attributableInr / 100_000;

  const recoverableInr = sum(filtered.map((c) => c.recoverableInr));
  const recoverableLakh = recoverableInr / 100_000;
  const recoveredInr = sum(filtered.map((c) => c.recoveredInr));
  const recoveredLakh = recoveredInr / 100_000;

  const lossMinimizedPct = recoverableInr > 0 ? clamp(Math.round((recoveredInr / recoverableInr) * 100), 0, 100) : 0;

  // Trend signals (proxy): compare Jan-Mar vs Oct-Dec within the current fiscal window.
  const lastQuarterMonths = new Set<typeof MONTHS[number]>(["Jan", "Feb", "Mar"]);
  const prevQuarterMonths = new Set<typeof MONTHS[number]>(["Oct", "Nov", "Dec"]);
  const lastQ = filtered.filter((c) => lastQuarterMonths.has(c.fiscalMonth));
  const prevQ = filtered.filter((c) => prevQuarterMonths.has(c.fiscalMonth));
  const lastQClaims = lastQ.length;
  const prevQClaims = prevQ.length || 1;
  const qoqClaimsGrowth = ((lastQClaims - prevQClaims) / prevQClaims) * 100;

  const lastQCost = sum(lastQ.map((c) => c.costInr));
  const prevQCost = sum(prevQ.map((c) => c.costInr)) || 1;
  const qoqCostGrowth = ((lastQCost - prevQCost) / prevQCost) * 100;

  const scopeLabel = vendorName
    ? "Vendor"
    : vendorType === "All"
      ? "All Vendors"
      : vendorType;

  const cards: KpiCard[] = vendorName
    ? [
        { label: "Vendor Claims", value: totalClaims.toLocaleString("en-IN"), trend: `${qoqClaimsGrowth >= 0 ? "+" : ""}${qoqClaimsGrowth.toFixed(0)}% QoQ`, color: "text-foreground" },
        { label: "Warranty Cost", value: formatInrLakhCr(totalCostLakh), trend: `${qoqCostGrowth >= 0 ? "+" : ""}${qoqCostGrowth.toFixed(0)}% QoQ`, color: "text-foreground" },
        {
          label: "Failure Rate",
          value: `${((filtered.filter((c) => c.status === "Vendor Liable").length / Math.max(1, totalClaims)) * 100).toFixed(1)}%`,
          trend: "Computed from ledger",
          color: "text-foreground",
        },
        { label: "Recoverable", value: formatInrLakhCr(recoverableLakh), trend: "Computed from ledger", color: "text-rail" },
        { label: "Amount Recovered", value: formatInrLakhCr(recoveredLakh), trend: `${recoverableInr > 0 ? Math.round((recoveredInr / recoverableInr) * 100) : 0}% recovered`, color: recoveredInr > 0 ? "text-recovery" : "text-foreground" },
        {
          label: "Reliability Score",
          value: `${clamp(Math.round(92 - (filtered.filter((c) => c.status === "Vendor Liable").length / Math.max(1, totalClaims)) * 260 - average(filtered.map((c) => c.slaBreachDays)) * 1.6), 0, 100)}%`,
          trend: "Ledger-based",
          color: "text-foreground",
        },
      ]
    : [
        { label: `${scopeLabel} Claims`, value: totalClaims.toLocaleString("en-IN"), trend: `${qoqClaimsGrowth >= 0 ? "+" : ""}${qoqClaimsGrowth.toFixed(0)}% QoQ`, color: "text-foreground" },
        { label: `${scopeLabel} Cost`, value: formatInrLakhCr(totalCostLakh), trend: `${qoqCostGrowth >= 0 ? "+" : ""}${qoqCostGrowth.toFixed(0)}% QoQ`, color: "text-foreground" },
        { label: "Supplier Attributable", value: formatInrLakhCr(attributableLakh), trend: `${totalCostInr > 0 ? Math.round((attributableInr / totalCostInr) * 100) : 0}% of total`, color: "text-loss" },
        { label: "Recoverable from Vendors", value: formatInrLakhCr(recoverableLakh), trend: "Computed from ledger", color: "text-rail" },
        { label: "Amount Recovered", value: formatInrLakhCr(recoveredLakh), trend: `${recoverableInr > 0 ? Math.round((recoveredInr / recoverableInr) * 100) : 0}% recovered`, color: recoveredInr > 0 ? "text-recovery" : "text-foreground" },
        { label: "Loss Minimized", value: `${lossMinimizedPct}%`, trend: "Recovered / Recoverable", color: lossMinimizedPct >= 70 ? "text-recovery" : "text-foreground" },
      ];

  return {
    cards,
    totals: {
      claims: totalClaims,
      costLakh: totalCostLakh,
      attributableLakh,
      recoverableLakh,
      recoveredLakh,
    },
  };
}

export type FailureCluster = { title: string; vendor: string; units: number; impact: string; severity: ClaimSeverity };

export function getSystemicFailureClusters(options: { vendorType: VendorType; vendorName?: string | null; seed: number; limit?: number }): FailureCluster[] {
  const { vendorType, vendorName = null, seed, limit = 4 } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  const map = new Map<string, { units: number; costInr: number; vendor: string }>();
  for (const c of filtered) {
    const key = `${c.component}|${c.failure}|${c.vendor}`;
    const row = map.get(key) ?? { units: 0, costInr: 0, vendor: c.vendor };
    row.units += 1;
    row.costInr += c.costInr;
    map.set(key, row);
  }

  const clusters = Array.from(map.entries())
    .map(([key, v]) => {
      const [component, failure, vendor] = key.split("|");
      const impactLakh = v.costInr / 100_000;
      const severity: ClaimSeverity = impactLakh >= 45 || v.units >= 26 ? "High" : impactLakh >= 18 || v.units >= 14 ? "Medium" : "Low";
      return {
        title: `${component} ${failure}`,
        vendor,
        units: v.units,
        impact: formatInrLakhCr(impactLakh),
        severity,
        _impactLakh: impactLakh,
      };
    })
    .sort((a, b) => b._impactLakh - a._impactLakh)
    .slice(0, limit)
    .map(({ _impactLakh: _ignore, ...rest }) => rest);

  return clusters;
}

export type RecoveryCase = { id: string; vendor: string; claims: number; amount: string; status: "Under Review" | "Negotiation" | "Approved" };

export function getRecoveryCasesForFilters(options: { vendorType: VendorType; vendorName?: string | null; seed: number; limit?: number }): RecoveryCase[] {
  const { vendorType, vendorName = null, seed, limit = 6 } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  const byVendor = new Map<string, { claims: number; outstandingInr: number; approvedInr: number; vendorLiableInr: number; underReviewPotentialInr: number }>();
  for (const c of filtered) {
    const row = byVendor.get(c.vendor) ?? { claims: 0, outstandingInr: 0, approvedInr: 0, vendorLiableInr: 0, underReviewPotentialInr: 0 };
    row.claims += 1;
    const outstanding = Math.max(0, c.recoverableInr - c.recoveredInr);
    row.outstandingInr += outstanding;
    if (c.status === "Approved") row.approvedInr += outstanding;
    if (c.status === "Vendor Liable") row.vendorLiableInr += outstanding;
    if (c.status === "Under Review") row.underReviewPotentialInr += outstanding;
    byVendor.set(c.vendor, row);
  }

  const cases = Array.from(byVendor.entries())
    .map(([vendor, v], idx) => {
      const status: RecoveryCase["status"] = v.approvedInr > v.vendorLiableInr && v.approvedInr > v.underReviewPotentialInr
        ? "Approved"
        : v.vendorLiableInr >= v.underReviewPotentialInr
          ? "Negotiation"
          : "Under Review";

      return {
        id: `REC-${String(200 + idx).padStart(3, "0")}`,
        vendor,
        claims: v.claims,
        amount: formatInrLakhCr(v.outstandingInr / 100_000),
        status,
        _outstandingInr: v.outstandingInr,
      };
    })
    .sort((a, b) => b._outstandingInr - a._outstandingInr)
    .slice(0, limit)
    .map(({ _outstandingInr: _ignore, ...rest }) => rest);

  return cases;
}

export type ComponentMapItem = { component: string; vendor: string; health: number };

export function getComponentMappingForFilters(options: { vendorType: VendorType; vendorName?: string | null; seed: number; limit?: number }): ComponentMapItem[] {
  const { vendorType, vendorName = null, seed, limit = 5 } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  const byComponent = new Map<string, Map<string, { costInr: number; claims: number; vendorLiableClaims: number; slaAvg: number }>>();
  for (const c of filtered) {
    const compKey = c.component;
    const vendorMap = byComponent.get(compKey) ?? new Map<string, { costInr: number; claims: number; vendorLiableClaims: number; slaAvg: number }>();
    const row = vendorMap.get(c.vendor) ?? { costInr: 0, claims: 0, vendorLiableClaims: 0, slaAvg: 0 };
    row.costInr += c.costInr;
    row.claims += 1;
    row.vendorLiableClaims += c.status === "Vendor Liable" ? 1 : 0;
    row.slaAvg += c.slaBreachDays;
    vendorMap.set(c.vendor, row);
    byComponent.set(compKey, vendorMap);
  }

  const items: Array<{ component: string; vendor: string; health: number; exposureInr: number }> = [];
  for (const [component, vendorMap] of byComponent.entries()) {
    let bestVendor = "";
    let bestExposure = -1;
    let bestHealth = 0;
    for (const [vendor, v] of vendorMap.entries()) {
      const failureRate = (v.vendorLiableClaims / Math.max(1, v.claims)) * 100;
      const slaAvg = v.slaAvg / Math.max(1, v.claims);
      const health = clamp(Math.round(92 - failureRate * 4.2 - slaAvg * 1.3), 45, 98);
      if (v.costInr > bestExposure) {
        bestExposure = v.costInr;
        bestVendor = vendor;
        bestHealth = health;
      }
    }
    if (bestVendor) items.push({ component, vendor: bestVendor, health: bestHealth, exposureInr: bestExposure });
  }

  return items
    .sort((a, b) => b.exposureInr - a.exposureInr)
    .slice(0, limit)
    .map(({ exposureInr: _exposureInr, ...rest }) => rest);
}

export type RiskFactor = { label: string; score: number };
export type RiskProfile = { overallRisk: number; rating: "Low" | "Medium" | "High"; factors: RiskFactor[]; primaryRiskVendor: string | null; primaryRiskSharePct: number };

export function getRiskProfileForFilters(options: { vendorType: VendorType; vendorName?: string | null; seed: number }): RiskProfile {
  const { vendorType, vendorName = null, seed } = options;
  const ledger = generateClaimsLedger("All", null, seed);
  const filteredByType = filterLedgerForVendorType(ledger, vendorType);
  const filtered = vendorName ? filteredByType.filter((c) => c.vendor === vendorName) : filteredByType;

  const totalCost = sum(filtered.map((c) => c.costInr)) || 1;
  const byVendorCost = new Map<string, number>();
  for (const c of filtered) byVendorCost.set(c.vendor, (byVendorCost.get(c.vendor) ?? 0) + c.costInr);
  const topVendor = Array.from(byVendorCost.entries()).sort((a, b) => b[1] - a[1])[0] ?? null;
  const topVendorShare = topVendor ? topVendor[1] / totalCost : 0;
  const vendorConcentration = clamp(Math.round(topVendorShare * 150), 0, 100);

  const totalClaims = filtered.length || 1;
  const vendorLiableClaims = filtered.filter((c) => c.status === "Vendor Liable").length;
  const componentFailureRate = clamp(Math.round((vendorLiableClaims / totalClaims) * 140), 0, 100);

  const recoverable = sum(filtered.map((c) => c.recoverableInr));
  const recovered = sum(filtered.map((c) => c.recoveredInr));
  const shortfall = recoverable > 0 ? 1 - recovered / recoverable : 0;
  const recoveryShortfall = clamp(Math.round(shortfall * 100), 0, 100);

  const months = MONTHS;
  const monthCost = months.map((m) => sum(filtered.filter((c) => c.fiscalMonth === m).map((c) => c.costInr)));
  const first = average(monthCost.slice(0, 3));
  const last = average(monthCost.slice(-3));
  const trend = first > 0 ? (last - first) / first : 0;
  const costGrowthTrend = clamp(Math.round(trend * 120 + 50), 0, 100);

  const factors: RiskFactor[] = [
    { label: "Vendor Concentration", score: vendorConcentration },
    { label: "Component Failure Rate", score: componentFailureRate },
    { label: "Recovery Shortfall", score: recoveryShortfall },
    { label: "Cost Growth Trend", score: costGrowthTrend },
  ];

  const overallRisk = clamp(Math.round(average(factors.map((f) => f.score))), 0, 100);
  const rating: RiskProfile["rating"] = overallRisk >= 70 ? "High" : overallRisk >= 45 ? "Medium" : "Low";

  return {
    overallRisk,
    rating,
    factors,
    primaryRiskVendor: topVendor ? topVendor[0] : null,
    primaryRiskSharePct: Math.round(topVendorShare * 100),
  };
}

export function getVendorNamesByType(vendorType: VendorType) {
  return directoryForType(vendorType).map((v) => v.name);
}

export type VendorStat = {
  name: string;
  component: string;
  rate: number;
  cost: string;
  score: number;
  type?: VendorDirectoryEntry["type"];
};

export function getVendorStatsByType(vendorType: VendorType, seed: number, limit = 8): VendorStat[] {
  const ledger = generateClaimsLedger("All", null, seed);
  const typeFiltered = filterLedgerForVendorType(ledger, vendorType);
  const entries = directoryForType(vendorType);

  const vendorRows = entries.map((v) => {
    const claims = typeFiltered.filter((c) => c.vendor === v.name);
    const total = claims.length || 1;
    const vendorLiable = claims.filter((c) => c.status === "Vendor Liable").length;
    const failureRate = (vendorLiable / total) * 100;
    const costLakh = sum(claims.map((c) => c.costInr)) / 100_000;
    const slaAvg = average(claims.map((c) => c.slaBreachDays));
    const score = clamp(Math.round(92 - failureRate * 4.0 - slaAvg * 1.4), 45, 98);
    return {
      name: v.name,
      component: v.component,
      rate: Math.round(failureRate * 10) / 10,
      cost: formatInrLakhCr(costLakh),
      _costLakh: costLakh,
      score,
      type: v.type,
    };
  });

  return vendorRows
    .sort((a, b) => b._costLakh - a._costLakh)
    .slice(0, limit)
    .map(({ _costLakh: _ignore, ...rest }) => rest);
}

export type KpiCard = { label: string; value: string; trend: string; color: string };

export function getKpiCardsForVendorType(vendorType: VendorType, seed: number): KpiCard[] {
  return computeKpisFromLedger({ vendorType, vendorName: null, seed }).cards;
}

export function getKpiCardsForVendor(vendorName: string, seed: number): KpiCard[] {
  const entry = getVendorEntryByName(vendorName);
  const vendorType = entry?.type ?? "All";
  return computeKpisFromLedger({ vendorType, vendorName, seed }).cards;
}

export type VendorLossDatum = { name: string; fullName: string; value: number; display: string };
export type VendorReliabilityDatum = { name: string; score: number };
export type ComponentFailureDatum = { name: string; value: number; display: string };

export function getVendorChartsData(vendorType: VendorType, seed: number, topN = 8) {
  const ledger = generateClaimsLedger("All", null, seed);
  const filtered = filterLedgerForVendorType(ledger, vendorType);

  const byVendorCost = new Map<string, number>();
  const byVendorLiable = new Map<string, number>();
  const byVendorClaims = new Map<string, number>();
  const byVendorSla = new Map<string, number[]>();

  const byComponentCost = new Map<string, number>();
  for (const c of filtered) {
    byVendorCost.set(c.vendor, (byVendorCost.get(c.vendor) ?? 0) + c.costInr);
    byVendorClaims.set(c.vendor, (byVendorClaims.get(c.vendor) ?? 0) + 1);
    if (c.status === "Vendor Liable") byVendorLiable.set(c.vendor, (byVendorLiable.get(c.vendor) ?? 0) + 1);
    const slaArr = byVendorSla.get(c.vendor) ?? [];
    slaArr.push(c.slaBreachDays);
    byVendorSla.set(c.vendor, slaArr);

    byComponentCost.set(c.component, (byComponentCost.get(c.component) ?? 0) + c.costInr);
  }

  const lossData: VendorLossDatum[] = Array.from(byVendorCost.entries())
    .map(([fullName, costInr]) => {
      const lakh = costInr / 100_000;
      return {
        name: toShortVendorName(fullName),
        fullName,
        value: Math.round(lakh),
        display: formatInrLakhCr(lakh),
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, topN);

  const reliabilityData: VendorReliabilityDatum[] = Array.from(byVendorClaims.entries())
    .map(([vendor, claims]) => {
      const liable = byVendorLiable.get(vendor) ?? 0;
      const failureRate = (liable / Math.max(1, claims)) * 100;
      const slaAvg = average(byVendorSla.get(vendor) ?? []);
      const score = clamp(Math.round(92 - failureRate * 4.1 - slaAvg * 1.2), 45, 98);
      return { name: toShortVendorName(vendor), score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  const componentFailureData: ComponentFailureDatum[] = Array.from(byComponentCost.entries())
    .map(([name, costInr]) => {
      const lakh = costInr / 100_000;
      return { name, value: Math.round(lakh), display: formatInrLakhCr(lakh) };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  return { lossData, reliabilityData, componentFailureData };
}

export type MonthlyTrendDatum = { month: string; claims: number; cost: number };
export type RadarDatum = Record<string, string | number> & { metric: string };
export type RecoveryPipelineDatum = { name: string; value: number; display: string; color: string };

export function getTrendAnalysisData(vendorType: VendorType, seed: number) {
  const ledger = generateClaimsLedger("All", null, seed);
  const filtered = filterLedgerForVendorType(ledger, vendorType);

  const monthlyTrend: MonthlyTrendDatum[] = MONTHS.map((m) => {
    const claims = filtered.filter((c) => c.fiscalMonth === m);
    const totalCostLakh = sum(claims.map((c) => c.costInr)) / 100_000;
    return {
      month: m,
      claims: claims.length,
      cost: Math.round(totalCostLakh),
    };
  });

  const entries = directoryForType(vendorType);
  const rng = mulberry32(seedFromParts("trend-analysis-vendors", vendorType, seed));
  const radarVendorsFull = pickN(rng, entries, Math.min(4, entries.length)).map((v) => v.name);
  const radarVendors = radarVendorsFull.map((v) => toShortVendorName(v));

  const byVendorClaims = new Map<string, ClaimRecord[]>();
  for (const name of radarVendorsFull) {
    byVendorClaims.set(name, filtered.filter((c) => c.vendor === name));
  }

  const metrics = ["Reliability", "Response", "Cost Mgmt", "Compliance", "Quality"] as const;
  const radarData: RadarDatum[] = metrics.map((metric) => {
    const row: RadarDatum = { metric };
    radarVendorsFull.forEach((vendor, idx) => {
      const claims = byVendorClaims.get(vendor) ?? [];
      const total = claims.length || 1;
      const liable = claims.filter((c) => c.status === "Vendor Liable").length;
      const approved = claims.filter((c) => c.status === "Approved").length;
      const slaAvg = average(claims.map((c) => c.slaBreachDays));
      const avgCost = average(claims.map((c) => c.costInr));

      const reliability = clamp(Math.round(92 - (liable / total) * 260 - slaAvg * 1.4), 45, 98);
      const response = clamp(Math.round(95 - slaAvg * 3.2), 45, 98);
      const costMgmt = clamp(Math.round(90 - (avgCost / 250_000) * 20), 45, 98);
      const compliance = clamp(Math.round((approved / total) * 100), 30, 98);
      const quality = clamp(Math.round(92 - ((liable + (claims.filter((c) => c.severity === "High").length * 0.6)) / total) * 220), 45, 98);

      const value = metric === "Reliability"
        ? reliability
        : metric === "Response"
          ? response
          : metric === "Cost Mgmt"
            ? costMgmt
            : metric === "Compliance"
              ? compliance
              : quality;

      row[radarVendors[idx]] = value;
    });
    return row;
  });

  const approvedOutstandingLakh = sum(filtered.filter((c) => c.status === "Approved").map((c) => Math.max(0, c.recoverableInr - c.recoveredInr))) / 100_000;
  const negotiationOutstandingLakh = sum(filtered.filter((c) => c.status === "Vendor Liable").map((c) => Math.max(0, c.recoverableInr - c.recoveredInr))) / 100_000;
  const underReviewPotentialLakh = sum(filtered.filter((c) => c.status === "Under Review").map((c) => Math.max(0, c.recoverableInr - c.recoveredInr))) / 100_000;

  const recoveryPipeline: RecoveryPipelineDatum[] = [
    { name: "Approved", value: Number(approvedOutstandingLakh.toFixed(1)), display: formatInrLakhCr(approvedOutstandingLakh), color: "#22c55e" },
    { name: "Negotiation", value: Number(negotiationOutstandingLakh.toFixed(1)), display: formatInrLakhCr(negotiationOutstandingLakh), color: "#f59e0b" },
    { name: "Under Review", value: Number(underReviewPotentialLakh.toFixed(1)), display: formatInrLakhCr(underReviewPotentialLakh), color: "#3b82f6" },
  ];

  return { monthlyTrend, radarData, radarVendors, recoveryPipeline };
}

export const CLAIMS = [
  { id: "CLM-1021", model: "Evolution Series", component: "Brake Valve", failure: "Pressure Leak", vendor: "Bharat Rail Components", cost: "₹1,85,000", status: "Under Review" },
  { id: "CLM-1045", model: "ES43ACi", component: "Traction Motor", failure: "Overheating", vendor: "Shakti Motors Pvt Ltd", cost: "₹2,40,000", status: "Vendor Liable" },
  { id: "CLM-1072", model: "Freight Control Unit", component: "Control PCB", failure: "Circuit Failure", vendor: "Aryan Electronics", cost: "₹95,000", status: "Approved" },
  { id: "CLM-1098", model: "WDG-4G", component: "Cooling Unit", failure: "Coolant Leak", vendor: "Triveni Industrial Systems", cost: "₹1,12,000", status: "Under Review" },
  { id: "CLM-1103", model: "WAP-7", component: "Brake Valve", failure: "Seal Degradation", vendor: "Bharat Rail Components", cost: "₹78,000", status: "Vendor Liable" },
  { id: "CLM-1127", model: "WAG-9", component: "Gearbox", failure: "Tooth Wear", vendor: "Deccan Drive Systems", cost: "₹1,64,000", status: "Under Review" },
  { id: "CLM-1132", model: "WAP-5", component: "Sensor", failure: "Signal Drift", vendor: "Indus Sensorics", cost: "₹54,000", status: "Approved" },
  { id: "CLM-1149", model: "EMU Coach", component: "HVAC Unit", failure: "Compressor Trip", vendor: "Konkan HVAC Pvt Ltd", cost: "₹1,26,000", status: "Under Review" },
  { id: "CLM-1156", model: "WDM-3A", component: "Wheelset", failure: "Spalling", vendor: "Utkal Wheelsets", cost: "₹2,05,000", status: "Vendor Liable" },
];

export const VENDOR_STATS = [
  { name: "Bharat Rail Components", component: "Brake Valves", rate: 8.2, cost: "₹1.1 Cr", score: 71 },
  { name: "Shakti Motors Pvt Ltd", component: "Traction Motors", rate: 3.1, cost: "₹42 Lakh", score: 89 },
  { name: "Aryan Electronics", component: "Control PCBs", rate: 5.4, cost: "₹63 Lakh", score: 81 },
  { name: "Triveni Industrial Systems", component: "Cooling Systems", rate: 2.2, cost: "₹18 Lakh", score: 93 },
  { name: "Deccan Drive Systems", component: "Gearboxes", rate: 3.8, cost: "₹33 Lakh", score: 86 },
  { name: "Indus Sensorics", component: "Sensors", rate: 3.4, cost: "₹22 Lakh", score: 88 },
  { name: "Konkan HVAC Pvt Ltd", component: "HVAC Units", rate: 4.1, cost: "₹27 Lakh", score: 83 },
  { name: "Utkal Wheelsets", component: "Wheelsets", rate: 3.2, cost: "₹19 Lakh", score: 88 },
];

export const CLUSTERS = [
  { title: "Brake Valve Pressure Leak", vendor: "Bharat Rail Components", units: 34, impact: "₹52 Lakh", severity: "High" as const },
  { title: "Control PCB Short Circuit", vendor: "Aryan Electronics", units: 19, impact: "₹18 Lakh", severity: "Medium" as const },
  { title: "Traction Motor Bearing Wear", vendor: "Shakti Motors Pvt Ltd", units: 12, impact: "₹28 Lakh", severity: "High" as const },
  { title: "HVAC Compressor Trip", vendor: "Konkan HVAC Pvt Ltd", units: 11, impact: "₹9 Lakh", severity: "Medium" as const },
];

export const RECOVERY_CASES = [
  { id: "REC-201", vendor: "Bharat Rail Components", claims: 14, amount: "₹36 Lakh", status: "Under Review" },
  { id: "REC-205", vendor: "Aryan Electronics", claims: 7, amount: "₹12 Lakh", status: "Negotiation" },
  { id: "REC-210", vendor: "Shakti Motors Pvt Ltd", claims: 4, amount: "₹6.5 Lakh", status: "Approved" },
  { id: "REC-214", vendor: "Deccan Drive Systems", claims: 5, amount: "₹8.2 Lakh", status: "Negotiation" },
];

export const VENDOR_LOSS_DATA = [
  { name: "Bharat Rail", fullName: "Bharat Rail Components", value: 120, display: "₹1.2 Cr" },
  { name: "Aryan Elec.", fullName: "Aryan Electronics", value: 68, display: "₹68 Lakh" },
  { name: "Shakti Motors", fullName: "Shakti Motors Pvt Ltd", value: 41, display: "₹41 Lakh" },
  { name: "Triveni Ind.", fullName: "Triveni Industrial Systems", value: 19, display: "₹19 Lakh" },
  { name: "Deccan Drive", fullName: "Deccan Drive Systems", value: 33, display: "₹33 Lakh" },
  { name: "Indus Sensors", fullName: "Indus Sensorics", value: 22, display: "₹22 Lakh" },
  { name: "Konkan HVAC", fullName: "Konkan HVAC Pvt Ltd", value: 27, display: "₹27 Lakh" },
  { name: "Utkal Wheels", fullName: "Utkal Wheelsets", value: 19, display: "₹19 Lakh" },
];

export const COMPONENT_FAILURE_DATA = [
  { name: "Brake Valve", value: 120, display: "₹1.2 Cr" },
  { name: "Traction Motor", value: 72, display: "₹72 Lakh" },
  { name: "Control PCB", value: 63, display: "₹63 Lakh" },
  { name: "Cooling Unit", value: 19, display: "₹19 Lakh" },
  { name: "Gearbox", value: 33, display: "₹33 Lakh" },
  { name: "Sensor", value: 22, display: "₹22 Lakh" },
  { name: "HVAC Unit", value: 27, display: "₹27 Lakh" },
  { name: "Wheelset", value: 19, display: "₹19 Lakh" },
];

export const VENDOR_RELIABILITY_DATA = [
  { name: "Triveni Ind.", score: 93 },
  { name: "Shakti Motors", score: 89 },
  { name: "Aryan Elec.", score: 81 },
  { name: "Bharat Rail", score: 71 },
  { name: "Deccan Drive", score: 86 },
  { name: "Indus Sensors", score: 88 },
  { name: "Konkan HVAC", score: 83 },
  { name: "Utkal Wheels", score: 88 },
];

export const COMPONENT_MAPPING = [
  { component: "Brake Valve", vendor: "Bharat Rail Components", health: 71 },
  { component: "Traction Motor Controller", vendor: "Shakti Motors Pvt Ltd", health: 89 },
  { component: "Signal Processing PCB", vendor: "Aryan Electronics", health: 81 },
  { component: "Cooling Unit", vendor: "Triveni Industrial Systems", health: 93 },
];

export const VENDOR_KPI_DATA: Record<string, Array<{ label: string; value: string; trend: string; color: string }>> = {
  "Bharat Rail Components": [
    { label: "Vendor Claims",     value: "4,750",    trend: "+18% YoY",         color: "text-foreground" },
    { label: "Warranty Cost",     value: "₹1.1 Cr",  trend: "38% of total",     color: "text-foreground" },
    { label: "Failure Rate",      value: "8.2%",     trend: "Highest vendor ⚠", color: "text-loss" },
    { label: "Recoverable",       value: "₹36 Lakh", trend: "Under Review",     color: "text-rail" },
    { label: "Amount Recovered",  value: "₹0",       trend: "0% recovered",     color: "text-loss" },
    { label: "Reliability Score", value: "71%",      trend: "Target: 85%",      color: "text-loss" },
  ],
  "Shakti Motors Pvt Ltd": [
    { label: "Vendor Claims",     value: "1,880",      trend: "+4% YoY",      color: "text-foreground" },
    { label: "Warranty Cost",     value: "₹42 Lakh",   trend: "15% of total", color: "text-foreground" },
    { label: "Failure Rate",      value: "3.1%",       trend: "Within SLA",   color: "text-recovery" },
    { label: "Recoverable",       value: "₹6.5 Lakh",  trend: "Approved ✓",   color: "text-recovery" },
    { label: "Amount Recovered",  value: "₹6.5 Lakh",  trend: "100% recovered", color: "text-recovery" },
    { label: "Reliability Score", value: "89%",        trend: "Above target", color: "text-recovery" },
  ],
  "Aryan Electronics": [
    { label: "Vendor Claims",     value: "2,510",    trend: "+9% YoY",       color: "text-foreground" },
    { label: "Warranty Cost",     value: "₹63 Lakh", trend: "22% of total",  color: "text-foreground" },
    { label: "Failure Rate",      value: "5.4%",     trend: "Elevated",      color: "text-loss" },
    { label: "Recoverable",       value: "₹12 Lakh", trend: "Negotiation",   color: "text-rail" },
    { label: "Amount Recovered",  value: "₹0",       trend: "In Progress",   color: "text-rail" },
    { label: "Reliability Score", value: "81%",      trend: "Near target",   color: "text-foreground" },
  ],
  "Triveni Industrial Systems": [
    { label: "Vendor Claims",     value: "880",   trend: "-2% YoY",      color: "text-foreground" },
    { label: "Warranty Cost",     value: "₹18 Lakh", trend: "6% of total", color: "text-foreground" },
    { label: "Failure Rate",      value: "2.2%",  trend: "Best vendor",  color: "text-recovery" },
    { label: "Recoverable",       value: "₹0",    trend: "No open cases", color: "text-muted-foreground" },
    { label: "Amount Recovered",  value: "₹0",    trend: "No claims",    color: "text-muted-foreground" },
    { label: "Reliability Score", value: "93%",   trend: "Excellent",    color: "text-recovery" },
  ],
};

export const MONTHLY_TREND_DATA = [
  { month: "Apr", claims: 890, cost: 32 },
  { month: "May", claims: 950, cost: 35 },
  { month: "Jun", claims: 1020, cost: 38 },
  { month: "Jul", claims: 980, cost: 37 },
  { month: "Aug", claims: 1100, cost: 41 },
  { month: "Sep", claims: 1050, cost: 39 },
  { month: "Oct", claims: 1180, cost: 44 },
  { month: "Nov", claims: 1130, cost: 43 },
  { month: "Dec", claims: 1280, cost: 48 },
  { month: "Jan", claims: 1220, cost: 46 },
  { month: "Feb", claims: 1160, cost: 44 },
  { month: "Mar", claims: 1350, cost: 52 },
];

export const VENDOR_RADAR_DATA = [
  { metric: "Reliability", "Bharat Rail": 71, "Shakti Motors": 88, "Aryan Elec.": 81, "Triveni Ind.": 93 },
  { metric: "Response", "Bharat Rail": 60, "Shakti Motors": 85, "Aryan Elec.": 78, "Triveni Ind.": 90 },
  { metric: "Cost Mgmt", "Bharat Rail": 55, "Shakti Motors": 80, "Aryan Elec.": 72, "Triveni Ind.": 88 },
  { metric: "Compliance", "Bharat Rail": 65, "Shakti Motors": 87, "Aryan Elec.": 75, "Triveni Ind.": 92 },
  { metric: "Quality", "Bharat Rail": 68, "Shakti Motors": 83, "Aryan Elec.": 79, "Triveni Ind.": 91 },
];

export const RECOVERY_PIPELINE_DATA = [
  { name: "Approved", value: 6.5, display: "₹6.5 Lakh", color: "#22c55e" },
  { name: "Negotiation", value: 12, display: "₹12 Lakh", color: "#f59e0b" },
  { name: "Under Review", value: 36, display: "₹36 Lakh", color: "#3b82f6" },
];
