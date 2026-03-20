import { BarChart3 } from "lucide-react";
import { useMemo } from "react";
import { getVendorStatsByType, seedFromParts, type VendorType } from "@/data/dashboardData";

interface VendorReliabilityProps {
  vendorType?: VendorType;
  refreshToken?: number;
  seed?: number;
}

export default function VendorReliability({ vendorType = "All", refreshToken = 0, seed }: VendorReliabilityProps) {
  const data = useMemo(
    () => getVendorStatsByType(vendorType, seed ?? seedFromParts("vendor-reliability", vendorType, refreshToken), 4),
    [vendorType, refreshToken, seed],
  );

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h2 className="card-title">
          <BarChart3 className="w-4 h-4 text-muted-foreground" /> Vendor Reliability Engine
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 divide-x divide-border">
        {data.map((vendor) => (
          <div key={vendor.name} className="p-6 hover:bg-secondary/50 transition-colors">
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">{vendor.component}</p>
            <h3 className="font-bold text-sm mb-4 h-10 text-foreground">{vendor.name}</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-muted-foreground uppercase">Failure Rate</span>
                <span className={`font-mono font-bold ${vendor.rate > 5 ? "text-loss" : "text-foreground"}`}>
                  {vendor.rate}%
                </span>
              </div>
              <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${vendor.rate > 5 ? "bg-loss" : "bg-rail"}`}
                  style={{ width: `${vendor.rate * 10}%` }}
                />
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[10px] text-muted-foreground uppercase">Warranty Cost</span>
                <span className="font-mono font-bold text-foreground">{vendor.cost}</span>
              </div>
              <div className="flex justify-between items-end pt-2">
                <span className="text-[10px] text-muted-foreground uppercase">Reliability</span>
                <span className={`font-mono font-bold ${vendor.score >= 85 ? "text-recovery" : vendor.score >= 75 ? "text-foreground" : "text-loss"}`}>
                  {vendor.score}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
