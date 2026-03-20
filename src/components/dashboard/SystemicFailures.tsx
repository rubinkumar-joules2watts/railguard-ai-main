import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { getRiskProfileForFilters, getSystemicFailureClusters, type VendorType } from "@/data/dashboardData";
import { useMemo } from "react";

interface SystemicFailuresProps {
  vendorType?: VendorType;
  vendorName?: string | null;
  seed: number;
}

export default function SystemicFailures({ vendorType = "All", vendorName = null, seed }: SystemicFailuresProps) {
  const clusters = useMemo(
    () => getSystemicFailureClusters({ vendorType, vendorName, seed, limit: 4 }),
    [vendorType, vendorName, seed],
  );

  const risk = useMemo(
    () => getRiskProfileForFilters({ vendorType, vendorName, seed }),
    [vendorType, vendorName, seed],
  );

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Systemic Failure Clusters</h2>
      {clusters.map((cluster, i) => (
        <motion.div
          key={i}
          whileHover={{ x: 4 }}
          transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
        >
          <div className={`dashboard-card ${cluster.severity === "High" ? "severity-high" : "severity-medium"}`}>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-sm leading-tight text-foreground">{cluster.title}</h3>
                <span className={cluster.severity === "High" ? "badge-danger" : "badge-default"}>
                  {cluster.severity}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <p className="text-[10px] uppercase text-muted-foreground font-bold">Affected Units</p>
                  <p className="text-lg font-mono font-bold text-foreground">{cluster.units}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-muted-foreground font-bold">Est. Exposure</p>
                  <p className="text-lg font-mono font-bold text-loss">{cluster.impact}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border text-[11px] text-muted-foreground">
                Primary Vendor: <span className="font-bold text-foreground">{cluster.vendor}</span>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
      <div className="insight-box rounded-sm">
        <p className="font-bold mb-1 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" /> AI Insight
        </p>
        {risk.primaryRiskVendor ? (
          <>
            Vendor <span className="font-bold underline">{risk.primaryRiskVendor}</span> accounts for {risk.primaryRiskSharePct}% of total warranty losses. Recommend triggering vendor performance review.
          </>
        ) : (
          <>No dominant vendor risk driver detected for the current filter.</>
        )}
      </div>
    </div>
  );
}
