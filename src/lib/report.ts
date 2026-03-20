import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type ReportKpi = {
  label: string;
  value: string;
  trend: string;
  color?: string;
};

export type DerivedMetric = {
  label: string;
  value: string;
  note?: string;
};

type WarrantyReportOptions = {
  title?: string;
  vendorType: string;
  vendorName?: string | null;
  generatedAt?: Date;
  kpis: ReportKpi[];
  derivedMetrics?: DerivedMetric[];
  highlightKpiLabel?: string;
};

function formatDateTime(dt: Date) {
  return dt.toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function safeFilePart(text: string) {
  return text.replace(/[^a-z0-9\-\s_]/gi, "").trim().replace(/\s+/g, "-").slice(0, 64) || "report";
}

export function downloadWarrantyPdfReport(options: WarrantyReportOptions) {
  const {
    title = "Warranty Report",
    vendorType,
    vendorName,
    generatedAt = new Date(),
    kpis,
    derivedMetrics = [],
    highlightKpiLabel,
  } = options;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("RailGuard AI", marginX, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(title, marginX, 74);

  doc.setDrawColor(220);
  doc.setLineWidth(1);
  doc.line(marginX, 88, pageWidth - marginX, 88);

  // Metadata
  doc.setFontSize(10);
  const metaLines = [
    `Generated: ${formatDateTime(generatedAt)}`,
    `Vendor type: ${vendorType}`,
    vendorName ? `Vendor: ${vendorName}` : undefined,
    highlightKpiLabel ? `Focus KPI: ${highlightKpiLabel}` : undefined,
    "Data: simulated (demo)",
  ].filter(Boolean) as string[];

  let y = 110;
  metaLines.forEach((line) => {
    doc.text(line, marginX, y);
    y += 14;
  });

  y += 6;

  // KPI table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("KPI Snapshot", marginX, y);

  autoTable(doc, {
    startY: y + 10,
    head: [["KPI", "Value", "Trend"]],
    body: kpis.map((k) => [k.label, k.value, k.trend]),
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 6,
      lineColor: [230, 230, 230],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [245, 245, 245],
      textColor: [20, 20, 20],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [252, 252, 252] },
    margin: { left: marginX, right: marginX },
    didParseCell: (data) => {
      if (highlightKpiLabel && data.section === "body" && data.row.index >= 0) {
        const rowLabel = kpis[data.row.index]?.label;
        if (rowLabel === highlightKpiLabel) {
          data.cell.styles.fillColor = [235, 242, 255];
        }
      }
    },
  });

  // Derived metrics
  const afterTableY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 22 : y + 120;
  let y2 = afterTableY;

  if (derivedMetrics.length) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Derived Metrics", marginX, y2);

    autoTable(doc, {
      startY: y2 + 10,
      head: [["Metric", "Value", "Note"]],
      body: derivedMetrics.map((m) => [m.label, m.value, m.note ?? ""]),
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: 6,
        lineColor: [230, 230, 230],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [245, 245, 245],
        textColor: [20, 20, 20],
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [252, 252, 252] },
      margin: { left: marginX, right: marginX },
      columnStyles: { 2: { cellWidth: 180 } },
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(`Page ${p} of ${pageCount}`, pageWidth - marginX, doc.internal.pageSize.getHeight() - 24, {
      align: "right",
    });
  }

  const fileName = `${safeFilePart(vendorType)}${vendorName ? "-" + safeFilePart(vendorName) : ""}-${safeFilePart(title)}.pdf`;
  doc.save(fileName);
}
