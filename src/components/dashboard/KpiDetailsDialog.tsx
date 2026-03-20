import { useMemo } from "react";
import { Calculator, Download } from "lucide-react";

import type { KpiCard } from "@/data/dashboardData";
import { downloadWarrantyPdfReport } from "@/lib/report";
import { buildDerivedMetrics } from "@/lib/kpi-metrics";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendorType: string;
  vendorName?: string | null;
  kpis: KpiCard[];
  activeKpi: KpiCard | null;
};

export default function KpiDetailsDialog({
  open,
  onOpenChange,
  vendorType,
  vendorName,
  kpis,
  activeKpi,
}: Props) {
  const derived = useMemo(() => buildDerivedMetrics(kpis, activeKpi?.label), [kpis, activeKpi?.label]);

  const primary = activeKpi?.value ?? "";
  const trend = activeKpi?.trend ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-3">
            <span className="truncate">{activeKpi?.label ?? "KPI Details"}</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadWarrantyPdfReport({
                  title: "KPI Drilldown",
                  vendorType,
                  vendorName,
                  kpis,
                  derivedMetrics: derived,
                  highlightKpiLabel: activeKpi?.label,
                });
              }}
              disabled={!activeKpi}
            >
              <Download /> Download PDF
            </Button>
          </DialogTitle>
          <DialogDescription>
            Click "Download PDF" to export a clean report. Values are simulated.
          </DialogDescription>
        </DialogHeader>

        {activeKpi ? (
          <div className="grid gap-4">
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-3xl font-mono font-bold text-foreground">{primary}</div>
                  <div className="text-xs text-muted-foreground mt-1">{trend}</div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calculator className="h-4 w-4" />
                  Calculations
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {derived.map((m) => (
                <div key={m.label} className="rounded-lg border bg-background/40 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{m.label}</div>
                  <div className="mt-1 text-sm font-semibold text-foreground">{m.value}</div>
                  {m.note ? <div className="mt-1 text-[11px] text-muted-foreground">{m.note}</div> : null}
                </div>
              ))}
            </div>

            <div className="rounded-lg border bg-secondary/40 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">How to read this</div>
              <div className="text-[11px] text-muted-foreground leading-relaxed">
                These are quick derived metrics based on the current KPI set (claims, cost, recoverable, recovered, etc.).
                Use them to spot high-impact levers before initiating vendor recovery actions.
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Select a KPI card to view details.</div>
        )}
      </DialogContent>
    </Dialog>
  );
}
