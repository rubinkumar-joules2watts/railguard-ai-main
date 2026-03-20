import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { getVendorChartsData, seedFromParts, type VendorType } from "@/data/dashboardData";

const COLORS = {
  rail: "hsl(221, 83%, 53%)",
  loss: "hsl(0, 84%, 60%)",
  recovery: "hsl(142, 71%, 45%)",
  muted: "hsl(215, 16%, 77%)",
};

const tabs = ["Warranty Cost by Vendor", "Vendor Reliability", "Top Failure Components"] as const;
type Tab = typeof tabs[number];

interface VendorChartsProps {
  vendorType?: VendorType;
  refreshToken?: number;
  seed?: number;
}

export default function VendorCharts({ vendorType = "All", refreshToken = 0, seed }: VendorChartsProps) {
  const [activeTab, setActiveTab] = useState<Tab>(tabs[0]);
  const [tabClicks, setTabClicks] = useState(0);

  const { lossData, reliabilityData, componentFailureData } = useMemo(() => {
    const resolvedSeed = seed ?? seedFromParts("vendor-charts", vendorType, refreshToken, activeTab, tabClicks);
    return getVendorChartsData(vendorType, resolvedSeed, 8);
  }, [vendorType, refreshToken, activeTab, tabClicks, seed]);

  return (
    <div className="dashboard-card">
      <div className="card-header flex-col items-start gap-3 sm:flex-row sm:items-center">
        <h2 className="card-title">Executive Vendor Intelligence</h2>
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setTabClicks((c) => c + 1);
              }}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                activeTab === tab
                  ? "bg-rail text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="p-6 h-72">
        {activeTab === "Warranty Cost by Vendor" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={lossData} layout="vertical" margin={{ left: 20, right: 30 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} tickFormatter={(v) => `₹${v}L`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(215,25%,27%)" }} width={100} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
                formatter={(value: number, name: string, props: any) => [props.payload.display, "Warranty Cost"]}
              />
              <Bar dataKey="value" radius={[0, 2, 2, 0]}>
                {lossData.map((entry, index) => (
                  <Cell key={index} fill={index === 0 ? COLORS.loss : COLORS.rail} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === "Vendor Reliability" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reliabilityData} margin={{ left: 20, right: 30 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)" }}
                formatter={(value: number) => [`${value}%`, "Reliability Score"]}
              />
              <Bar dataKey="score" radius={[2, 2, 0, 0]}>
                {reliabilityData.map((entry, index) => (
                  <Cell key={index} fill={entry.score >= 85 ? COLORS.recovery : entry.score >= 75 ? COLORS.rail : COLORS.loss} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === "Top Failure Components" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={componentFailureData} layout="vertical" margin={{ left: 20, right: 30 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(215,16%,47%)" }} tickFormatter={(v) => `₹${v}L`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(215,25%,27%)" }} width={110} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: "1px solid hsl(214,32%,91%)" }}
                formatter={(value: number, name: string, props: any) => [props.payload.display, "Warranty Cost"]}
              />
              <Bar dataKey="value" radius={[0, 2, 2, 0]} fill={COLORS.rail}>
                {componentFailureData.map((entry, index) => (
                  <Cell key={index} fill={index === 0 ? COLORS.loss : COLORS.rail} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
