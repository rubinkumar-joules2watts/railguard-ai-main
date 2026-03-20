import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
  PieChart, Pie, Cell,
} from "recharts";
import { TrendingUp, Activity, PieChart as PieIcon } from "lucide-react";
import { getTrendAnalysisData, seedFromParts, type VendorType } from "@/data/dashboardData";

const COLORS = {
  rail: "hsl(221, 83%, 53%)",
  loss: "hsl(0, 84%, 60%)",
  recovery: "hsl(142, 71%, 45%)",
  warning: "#f59e0b",
  muted: "hsl(215, 16%, 47%)",
};

const VENDOR_COLORS = [COLORS.loss, COLORS.rail, COLORS.warning, COLORS.recovery];

const tabs = ["Monthly Trend", "Vendor Radar", "Recovery Pipeline"] as const;
type Tab = typeof tabs[number];

const TAB_ICONS = {
  "Monthly Trend": TrendingUp,
  "Vendor Radar": Activity,
  "Recovery Pipeline": PieIcon,
};

interface TrendAnalysisProps {
  vendorType?: VendorType;
  refreshToken?: number;
  seed?: number;
}

export default function TrendAnalysis({ vendorType = "All", refreshToken = 0, seed }: TrendAnalysisProps) {
  const [activeTab, setActiveTab] = useState<Tab>(tabs[0]);
  const [tabClicks, setTabClicks] = useState(0);

  const { monthlyTrend, radarData, radarVendors, recoveryPipeline } = useMemo(() => {
    const resolvedSeed = seed ?? seedFromParts("trend-analysis", vendorType, refreshToken, activeTab, tabClicks);
    return getTrendAnalysisData(vendorType, resolvedSeed);
  }, [vendorType, refreshToken, activeTab, tabClicks, seed]);

  const totalRecovery = recoveryPipeline.reduce((sum, d) => sum + d.value, 0);
  const yoyClaimsGrowth = useMemo(() => {
    const first = monthlyTrend[0]?.claims ?? 1;
    const last = monthlyTrend[monthlyTrend.length - 1]?.claims ?? first;
    return ((last - first) / Math.max(1, first)) * 100;
  }, [monthlyTrend]);
  const costDelta = useMemo(() => {
    const first = monthlyTrend[0]?.cost ?? 0;
    const last = monthlyTrend[monthlyTrend.length - 1]?.cost ?? first;
    return last - first;
  }, [monthlyTrend]);

  return (
    <div className="dashboard-card">
      <div className="card-header flex-col items-start gap-3 sm:flex-row sm:items-center">
        <h2 className="card-title">Trend &amp; Deep Analysis</h2>
        <div className="flex gap-1 flex-wrap">
          {tabs.map((tab) => {
            const Icon = TAB_ICONS[tab];
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setTabClicks((c) => c + 1);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors rounded-sm ${
                  activeTab === tab
                    ? "bg-rail text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3 h-3" />
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-6">
        {/* Monthly Trend */}
        {activeTab === "Monthly Trend" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="flex gap-6 mb-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="w-4 h-0.5 inline-block" style={{ backgroundColor: COLORS.rail }} />
                Claims (units)
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="w-4 h-0.5 inline-block" style={{ backgroundColor: COLORS.loss }} />
                Cost (₹ Lakh)
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrend} margin={{ right: 20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradClaims" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.rail} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={COLORS.rail} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradCost" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.loss} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={COLORS.loss} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" strokeOpacity={0.5} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: COLORS.muted }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10, fill: COLORS.muted }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: COLORS.muted }} tickFormatter={(v) => `₹${v}L`} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)", borderRadius: "6px" }}
                    formatter={(value: number, name: string) => [
                      name === "claims" ? `${value.toLocaleString()} units` : `₹${value} Lakh`,
                      name === "claims" ? "Claims" : "Cost",
                    ]}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="claims" stroke={COLORS.rail} strokeWidth={2} fill="url(#gradClaims)" dot={false} activeDot={{ r: 4 }} />
                  <Area yAxisId="right" type="monotone" dataKey="cost" stroke={COLORS.loss} strokeWidth={2} fill="url(#gradCost)" dot={false} activeDot={{ r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 p-3 rounded bg-loss/5 border border-loss/20">
              <p className="text-xs font-bold text-loss">{yoyClaimsGrowth >= 0 ? "+" : ""}{yoyClaimsGrowth.toFixed(1)}% YoY Claims Growth</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Warranty costs changed by ₹{Math.abs(costDelta).toFixed(0)} Lakh over 12 months. Review vendor SLAs and target the top recurring component failures for the selected vendor type.
              </p>
            </div>
          </motion.div>
        )}

        {/* Vendor Radar */}
        {activeTab === "Vendor Radar" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} margin={{ top: 10, right: 40, bottom: 10, left: 40 }}>
                  <PolarGrid stroke="hsl(214,32%,91%)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: COLORS.muted }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: COLORS.muted }} tickCount={4} />
                  {radarVendors.map((vendor, i) => (
                    <Radar
                      key={vendor}
                      name={vendor}
                      dataKey={vendor}
                      stroke={VENDOR_COLORS[i]}
                      fill={VENDOR_COLORS[i]}
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)", borderRadius: "6px" }}
                    formatter={(value: number, name: string) => [`${value}/100`, name]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 p-3 rounded bg-secondary">
              <p className="text-[11px] text-muted-foreground">
                Radar compares 5 performance dimensions for the current vendor set.
                Use this view to spot underperformers and prioritize corrective actions.
              </p>
            </div>
          </motion.div>
        )}

        {/* Recovery Pipeline */}
        {activeTab === "Recovery Pipeline" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col sm:flex-row gap-6 items-center"
          >
            <div className="h-64 w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={recoveryPipeline}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={700}
                  >
                    {recoveryPipeline.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)", borderRadius: "6px" }}
                    formatter={(_value: number, _name: string, props: { payload: { display: string; name: string } }) => [
                      props.payload.display,
                      props.payload.name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 space-y-3">
              <div className="text-center mb-4">
                <p className="text-2xl font-bold text-foreground">₹{totalRecovery.toFixed(1)} Lakh</p>
                <p className="text-xs text-muted-foreground">Total Recovery Pipeline</p>
              </div>
              {recoveryPipeline.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-foreground">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-foreground">{item.display}</span>
                    <span className="text-[10px] text-muted-foreground ml-1">
                      ({((item.value / totalRecovery) * 100).toFixed(0)}%)
                    </span>
                  </div>
                </div>
              ))}
              <div className="mt-4 pt-3 border-t border-border">
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                  <span>Approval Rate</span>
                  <span className="font-bold text-recovery">11.9% approved</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: COLORS.recovery }}
                    initial={{ width: 0 }}
                    animate={{ width: "11.9%" }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
