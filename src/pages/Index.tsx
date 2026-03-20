import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download, Zap, Moon, Sun, Bell, Search,
  Shield, Plus, Building2,
} from "lucide-react";
import KPIGrid from "@/components/dashboard/KPIGrid";
import ClaimIntakeTable from "@/components/dashboard/ClaimIntakeTable";
import SystemicFailures from "@/components/dashboard/SystemicFailures";
import VendorReliability from "@/components/dashboard/VendorReliability";
import RecoveryWorkflow from "@/components/dashboard/RecoveryWorkflow";
import ComponentMapping from "@/components/dashboard/ComponentMapping";
import VendorCharts from "@/components/dashboard/VendorCharts";
import TrendAnalysis from "@/components/dashboard/TrendAnalysis";
import RiskMeter from "@/components/dashboard/RiskMeter";
import AIAdvisor from "@/components/dashboard/AIAdvisor";
import KpiDetailsDialog from "@/components/dashboard/KpiDetailsDialog";
import { useTheme } from "@/hooks/useTheme";
import {
  VENDOR_TYPES,
  type VendorType,
  getVendorNamesByType,
  getKpiCardsForVendorType,
  getKpiCardsForVendor,
  seedFromParts,
} from "@/data/dashboardData";
import { downloadWarrantyPdfReport } from "@/lib/report";
import { buildDerivedMetrics } from "@/lib/kpi-metrics";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NAV_ITEMS = ["Overview", "Claims", "Vendors", "Recovery", "Analytics"] as const;
type NavItem = typeof NAV_ITEMS[number];

const TAB_META: Record<NavItem, { title: string; subtitle: string }> = {
  Overview: {
    title: "Good morning, Team 👋",
    subtitle: "Here's what's happening with your warranty portfolio today.",
  },
  Claims: {
    title: "Claim Management",
    subtitle: "Review, classify, and track all active warranty claims.",
  },
  Vendors: {
    title: "Vendor Intelligence",
    subtitle: "Monitor vendor reliability, failure rates, and warranty costs.",
  },
  Recovery: {
    title: "Recovery Workflow",
    subtitle: "Track vendor recovery cases and supply chain health.",
  },
  Analytics: {
    title: "Analytics & Trends",
    subtitle: "Deep-dive into warranty trends, risk scores, and cost patterns.",
  },
};

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.25, ease: [0.2, 0, 0, 1] },
};

export default function Index() {
  const { isDark, toggle } = useTheme();
  const [activeNav, setActiveNav] = useState<NavItem>("Overview");
  const [refreshToken, setRefreshToken] = useState(0);
  const [vendorType, setVendorType] = useState<VendorType>("All");
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [kpiDialogOpen, setKpiDialogOpen] = useState(false);
  const [activeKpiIndex, setActiveKpiIndex] = useState<number | null>(null);

  const dataSeed = useMemo(
    () => seedFromParts("data-ledger", vendorType, selectedVendor ?? "all", refreshToken),
    [vendorType, selectedVendor, refreshToken],
  );

  const vendorNames = useMemo(() => getVendorNamesByType(vendorType), [vendorType]);
  const kpis = useMemo(() => {
    if (selectedVendor) return getKpiCardsForVendor(selectedVendor, dataSeed);
    return getKpiCardsForVendorType(vendorType, dataSeed);
  }, [vendorType, selectedVendor, dataSeed]);

  const activeKpi = activeKpiIndex !== null ? kpis[activeKpiIndex] ?? null : null;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const meta = TAB_META[activeNav];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased">

      {/* ── Top Navigation ──────────────────────────────────── */}
      <nav className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-6">

          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"
              style={{ boxShadow: "0 0 14px hsl(258 91% 68% / 0.4)" }}
            >
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-base text-foreground tracking-tight">RailGuard AI</span>
          </div>

          {/* Nav Pills */}
          <div className="hidden md:flex items-center gap-1 bg-secondary rounded-full p-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setActiveNav(item);
                  setRefreshToken((t) => t + 1);
                }}
                className={activeNav === item ? "nav-pill-active" : "nav-pill-inactive"}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button className="icon-btn" title="Search">
              <Search className="w-4 h-4" />
            </button>
            <button className="icon-btn relative" title="Notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
            </button>
            <button onClick={toggle} className="icon-btn" title={isDark ? "Light mode" : "Dark mode"}>
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div
              className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold ml-1"
              style={{ boxShadow: "0 0 12px hsl(258 91% 68% / 0.35)" }}
            >
              R
            </div>
          </div>
        </div>
      </nav>

      {/* ── Page Content ────────────────────────────────────── */}
      <div className="max-w-[1440px] mx-auto p-6">

        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-recovery animate-pulse" />
              <span className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                {today}
              </span>
            </div>
            <AnimatePresence mode="wait">
              <motion.h1
                key={activeNav + "-title"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="text-2xl md:text-3xl font-bold tracking-tight text-foreground"
              >
                {meta.title}
              </motion.h1>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.p
                key={activeNav + "-sub"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: 0.05 }}
                className="text-sm text-muted-foreground mt-1"
              >
                {meta.subtitle}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="flex gap-2.5 items-center">
            <button
              className="btn-secondary flex items-center gap-2"
              onClick={() => {
                downloadWarrantyPdfReport({
                  title: "Warranty Summary",
                  vendorType,
                  vendorName: selectedVendor,
                  kpis,
                  derivedMetrics: buildDerivedMetrics(kpis),
                });
              }}
            >
              <Download className="w-4 h-4" /> Export
            </button>
            <button className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Log Claim
            </button>
            <button
              className="btn-primary flex items-center gap-2"
              style={{ background: "hsl(142 71% 42%)", boxShadow: "0 4px 14px hsl(142 71% 42% / 0.3)" }}
            >
              <Zap className="w-4 h-4" /> Initiate Recovery
            </button>
          </div>
        </header>

        {/* Vendor Filter */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-2">
            <Building2 className="w-3.5 h-3.5" /> Filter by Vendor
          </div>

          <div className="w-[220px]">
            <Select
              value={vendorType}
              onValueChange={(value) => {
                setVendorType(value as VendorType);
                setSelectedVendor(null);
                setRefreshToken((t) => t + 1);
              }}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Vendor type" />
              </SelectTrigger>
              <SelectContent>
                {VENDOR_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <button
            onClick={() => setSelectedVendor(null)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all border ${
              selectedVendor === null
                ? "bg-primary text-primary-foreground border-primary shadow-md"
                : "bg-secondary text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            All Vendors
          </button>
          {vendorNames.map((name) => (
            <button
              key={name}
              onClick={() => setSelectedVendor(selectedVendor === name ? null : name)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all border ${
                selectedVendor === name
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-secondary text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {name.split(" ").slice(0, 2).join(" ")}
            </button>
          ))}
          {selectedVendor && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="ml-2 text-[11px] text-muted-foreground"
            >
              Showing KPIs for <span className="font-bold text-foreground">{selectedVendor}</span>
            </motion.span>
          )}
        </div>

        {/* KPIs */}
        <KPIGrid
          overrideData={kpis}
          onCardClick={(_kpi, idx) => {
            setActiveKpiIndex(idx);
            setKpiDialogOpen(true);
          }}
        />

        {/* ── Tab Views ───────────────────────────────────────── */}
        <AnimatePresence mode="wait">

          {/* OVERVIEW */}
          {activeNav === "Overview" && (
            <motion.div key="overview" {...PAGE_TRANSITION} className="grid grid-cols-12 gap-5">
              <div className="col-span-12 lg:col-span-8"><ClaimIntakeTable vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-4"><SystemicFailures vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12"><VendorReliability vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-8"><VendorCharts vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-4"><RiskMeter vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12"><TrendAnalysis vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-7"><RecoveryWorkflow vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-5"><ComponentMapping vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
            </motion.div>
          )}

          {/* CLAIMS */}
          {activeNav === "Claims" && (
            <motion.div key="claims" {...PAGE_TRANSITION} className="grid grid-cols-12 gap-5">
              <div className="col-span-12 lg:col-span-8"><ClaimIntakeTable vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-4"><SystemicFailures vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
            </motion.div>
          )}

          {/* VENDORS */}
          {activeNav === "Vendors" && (
            <motion.div key="vendors" {...PAGE_TRANSITION} className="grid grid-cols-12 gap-5">
              <div className="col-span-12"><VendorReliability vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-8"><VendorCharts vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-4"><RiskMeter vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
            </motion.div>
          )}

          {/* RECOVERY */}
          {activeNav === "Recovery" && (
            <motion.div key="recovery" {...PAGE_TRANSITION} className="grid grid-cols-12 gap-5">
              <div className="col-span-12 lg:col-span-7"><RecoveryWorkflow vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-5"><ComponentMapping vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
            </motion.div>
          )}

          {/* ANALYTICS */}
          {activeNav === "Analytics" && (
            <motion.div key="analytics" {...PAGE_TRANSITION} className="grid grid-cols-12 gap-5">
              <div className="col-span-12"><TrendAnalysis vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-8"><VendorCharts vendorType={vendorType} seed={dataSeed} /></div>
              <div className="col-span-12 lg:col-span-4"><RiskMeter vendorType={vendorType} vendorName={selectedVendor} seed={dataSeed} /></div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-border flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em]">
            RailGuard AI • Warranty Management Platform • All data simulated
          </p>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-recovery animate-pulse" />
            AI Engine v4.2 active
          </div>
        </footer>
      </div>

      <KpiDetailsDialog
        open={kpiDialogOpen}
        onOpenChange={setKpiDialogOpen}
        vendorType={vendorType}
        vendorName={selectedVendor}
        kpis={kpis}
        activeKpi={activeKpi}
      />

      <AIAdvisor />
    </div>
  );
}
