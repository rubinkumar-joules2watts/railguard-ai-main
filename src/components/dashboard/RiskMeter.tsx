import { motion } from "framer-motion";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import { AlertTriangle, ShieldAlert } from "lucide-react";

import { useMemo } from "react";
import { getRiskProfileForFilters, type VendorType } from "@/data/dashboardData";

interface RiskMeterProps {
  vendorType?: VendorType;
  vendorName?: string | null;
  seed: number;
}

export default function RiskMeter({ vendorType = "All", vendorName = null, seed }: RiskMeterProps) {
  const risk = useMemo(
    () => getRiskProfileForFilters({ vendorType, vendorName, seed }),
    [vendorType, vendorName, seed],
  );

  const RISK_FACTORS = useMemo(
    () => risk.factors.map((f) => ({
      label: f.label,
      score: f.score,
      color: f.score >= 70 ? "#ef4444" : "#f59e0b",
    })),
    [risk.factors],
  );

  const gaugeData = useMemo(
    () => [{ name: "Risk", value: risk.overallRisk, fill: "#ef4444" }],
    [risk.overallRisk],
  );

  return (
    <div className="dashboard-card h-full flex flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-loss" />
          <h2 className="card-title">Portfolio Risk Score</h2>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-bold bg-loss/10 text-loss rounded tracking-wider uppercase">
          {risk.rating} Risk
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        {/* Gauge */}
        <div className="relative h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="75%"
              innerRadius="55%"
              outerRadius="80%"
              barSize={16}
              data={gaugeData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                dataKey="value"
                cornerRadius={8}
                background={{ fill: "hsl(215,16%,92%)" }}
              />
            </RadialBarChart>
          </ResponsiveContainer>

          {/* Score overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-4">
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5, ease: [0.2, 0, 0, 1] }}
              className="text-4xl font-bold text-loss leading-none"
            >
              {risk.overallRisk}
            </motion.span>
            <span className="text-[10px] text-muted-foreground mt-0.5">out of 100</span>
          </div>

          {/* Gauge labels */}
          <div className="absolute bottom-2 left-4 text-[9px] font-bold text-recovery uppercase tracking-wider">Low</div>
          <div className="absolute bottom-2 right-4 text-[9px] font-bold text-loss uppercase tracking-wider">High</div>
        </div>

        {/* Risk Factors */}
        <div className="mt-2 space-y-3 flex-1">
          {RISK_FACTORS.map((factor, i) => (
            <motion.div
              key={factor.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * i + 0.4 }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] text-muted-foreground">{factor.label}</span>
                <span className="text-[11px] font-bold text-foreground">{factor.score}</span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: factor.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${factor.score}%` }}
                  transition={{ delay: 0.15 * i + 0.5, duration: 0.7, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Alert */}
        <div className="mt-4 p-3 rounded bg-loss/5 border border-loss/20 flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-loss flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-muted-foreground">
            {risk.primaryRiskVendor ? (
              <>
                <span className="font-bold text-foreground">{risk.primaryRiskVendor}</span> is the primary risk driver.
                Initiating a vendor audit is strongly recommended.
              </>
            ) : (
              <>No single vendor dominates the current risk profile.</>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
