import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, AlertCircle, CheckCircle2, Clock, ChevronDown, ChevronUp, Search } from "lucide-react";
import { getClaimRowsForFilters, seedFromParts, type VendorType } from "@/data/dashboardData";

const statusConfig: Record<string, { icon: typeof AlertCircle; className: string }> = {
  "Vendor Liable": { icon: AlertCircle, className: "text-loss" },
  "Approved": { icon: CheckCircle2, className: "text-recovery" },
  "Under Review": { icon: Clock, className: "text-muted-foreground" },
};

interface ClaimIntakeTableProps {
  vendorType?: VendorType;
  vendorName?: string | null;
  seed: number;
}

export default function ClaimIntakeTable({ vendorType = "All", vendorName = null, seed }: ClaimIntakeTableProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const claims = getClaimRowsForFilters({ vendorType, vendorName, seed, limit: 60 });
  const filtered = claims.filter(c =>
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.component.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h2 className="card-title">
          <Zap className="w-4 h-4 text-rail" /> AI Claim Intake & Classification
        </h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search claims..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs border border-border bg-card rounded-sm focus:outline-none focus:ring-1 focus:ring-rail w-48"
            />
          </div>
          <span className="badge-ai">Real-time Processing</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="table-header">Claim ID</th>
              <th className="table-header">Model / Component</th>
              <th className="table-header">Vendor</th>
              <th className="table-header">Cost</th>
              <th className="table-header">Status</th>
              <th className="table-header w-8"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((claim) => {
              const status = statusConfig[claim.status] || statusConfig["Under Review"];
              const StatusIcon = status.icon;
              const isExpanded = expandedRow === claim.id;

              return (
                <motion.tr
                  key={claim.id}
                  className="table-row cursor-pointer"
                  onClick={() => setExpandedRow(isExpanded ? null : claim.id)}
                  layout
                >
                  <td className="table-cell font-mono font-bold text-rail">{claim.id}</td>
                  <td className="table-cell">
                    <div className="font-bold text-foreground">{claim.component}</div>
                    <div className="text-[11px] text-muted-foreground">{claim.model} • {claim.failure}</div>
                    <div className="mt-1">
                      <span className="badge-ai">AI Classified: {claim.failure}</span>
                    </div>
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-2 p-2 bg-secondary rounded-sm text-[11px] text-muted-foreground"
                        >
                          <p className="font-semibold text-foreground mb-1">AI Analysis</p>
                          <p>
                            Failure mode classified from technician field notes. Pattern matches {((seedFromParts("ai-similar", claim.id, seed) % 20) + 5)} similar incidents in last 90 days.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </td>
                  <td className="table-cell text-muted-foreground">{claim.vendor}</td>
                  <td className="table-cell font-mono font-bold">{claim.cost}</td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center gap-1.5 font-medium ${status.className}`}>
                      <StatusIcon className="w-3 h-3" />
                      {claim.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
