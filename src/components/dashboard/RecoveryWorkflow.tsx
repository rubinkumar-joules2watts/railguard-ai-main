import { useState } from "react";
import { Package, ArrowRight } from "lucide-react";
import { getRecoveryCasesForFilters, type VendorType } from "@/data/dashboardData";
import { useMemo } from "react";

const statusColors: Record<string, string> = {
  "Under Review": "text-muted-foreground",
  "Negotiation": "text-rail",
  "Approved": "text-recovery",
};

interface RecoveryWorkflowProps {
  vendorType?: VendorType;
  vendorName?: string | null;
  seed: number;
}

export default function RecoveryWorkflow({ vendorType = "All", vendorName = null, seed }: RecoveryWorkflowProps) {
  const [selectedCase, setSelectedCase] = useState<string | null>(null);

  const cases = useMemo(
    () => getRecoveryCasesForFilters({ vendorType, vendorName, seed, limit: 6 }),
    [vendorType, vendorName, seed],
  );

  const pipelineLabel = useMemo(() => {
    const totalLakh = cases.reduce((sum, c) => {
      const num = parseFloat(c.amount.replace(/[^0-9.]/g, ""));
      const isCr = /Cr/i.test(c.amount);
      return sum + (isCr ? num * 100 : num);
    }, 0);
    return totalLakh >= 100 ? `₹${(totalLakh / 100).toFixed(totalLakh >= 250 ? 0 : 1)}Cr Pipeline` : `₹${totalLakh.toFixed(0)}L Pipeline`;
  }, [cases]);

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h2 className="card-title">Automated Vendor Recovery Workflow</h2>
        <span className="badge-success">{pipelineLabel}</span>
      </div>
      <div>
        {cases.map((rec) => (
          <div
            key={rec.id}
            className={`flex items-center justify-between p-4 border-b border-border last:border-0 cursor-pointer transition-colors ${
              selectedCase === rec.id ? "bg-secondary/80" : "hover:bg-secondary/30"
            }`}
            onClick={() => setSelectedCase(selectedCase === rec.id ? null : rec.id)}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center text-muted-foreground">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{rec.vendor}</div>
                <div className="text-[11px] text-muted-foreground">{rec.id} • {rec.claims} Claims Linked</div>
              </div>
            </div>
            <div className="text-right flex items-center gap-4">
              <div>
                <div className="text-sm font-mono font-bold text-recovery">{rec.amount}</div>
                <div className={`text-[10px] font-bold uppercase ${statusColors[rec.status]}`}>{rec.status}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
