import { ArrowRight } from "lucide-react";
import { getComponentMappingForFilters, type VendorType } from "@/data/dashboardData";
import { useMemo } from "react";

interface ComponentMappingProps {
  vendorType?: VendorType;
  vendorName?: string | null;
  seed: number;
}

export default function ComponentMapping({ vendorType = "All", vendorName = null, seed }: ComponentMappingProps) {
  const mapping = useMemo(
    () => getComponentMappingForFilters({ vendorType, vendorName, seed, limit: 5 }),
    [vendorType, vendorName, seed],
  );

  return (
    <div className="dashboard-card h-full">
      <div className="card-header">
        <h2 className="card-title">Supply Intelligence Map</h2>
      </div>
      <div className="p-4 space-y-3">
        {mapping.map((item) => (
          <div key={item.component} className="flex items-center gap-3 group">
            <div className="flex-1 p-3 border border-border rounded-sm bg-card group-hover:border-rail/40 transition-colors">
              <div className="text-[10px] uppercase text-muted-foreground font-bold mb-1">{item.component}</div>
              <div className="text-xs font-bold text-foreground">{item.vendor}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className={`text-sm font-mono font-bold flex-shrink-0 w-12 text-right ${item.health < 80 ? "text-loss" : "text-recovery"}`}>
              {item.health}%
            </div>
          </div>
        ))}
        <div className="pt-3 border-t border-border">
          <p className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Health Score Legend</p>
          <div className="flex gap-4 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-recovery" /> ≥80% Healthy</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-loss" /> &lt;80% At Risk</span>
          </div>
        </div>
      </div>
    </div>
  );
}
