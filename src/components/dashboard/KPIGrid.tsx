import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Target, DollarSign, AlertTriangle, ShieldCheck } from "lucide-react";
import { KPI_DATA } from "@/data/dashboardData";

const ICONS = [TrendingUp, DollarSign, AlertTriangle, Target, ShieldCheck, TrendingUp];

const ACCENTS = [
  "221 83% 60%",
  "0 84% 60%",
  "38 92% 55%",
  "258 91% 68%",
  "142 71% 50%",
  "142 71% 50%",
];

interface KPIGridProps {
  overrideData?: typeof KPI_DATA;
  onCardClick?: (kpi: (typeof KPI_DATA)[number], index: number) => void;
}

export default function KPIGrid({ overrideData, onCardClick }: KPIGridProps) {
  const data = overrideData ?? KPI_DATA;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <AnimatePresence mode="wait">
        {data.map((kpi, i) => {
          const Icon = ICONS[i];
          const accent = ACCENTS[i];

          const clickable = Boolean(onCardClick);

          return (
            <motion.div
              key={kpi.label + kpi.value}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: i * 0.05, duration: 0.35, ease: [0.2, 0, 0, 1] }}
            >
              <div
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : undefined}
                onClick={clickable ? () => onCardClick?.(kpi, i) : undefined}
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onCardClick?.(kpi, i);
                        }
                      }
                    : undefined
                }
                className={`dashboard-card p-5 relative overflow-hidden group ${
                  clickable
                    ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    : "cursor-default"
                }`}
              >

                {/* Glow blob */}
                <div
                  className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-[0.07] blur-xl pointer-events-none"
                  style={{ background: `hsl(${accent})` }}
                />

                {/* Header row */}
                <div className="flex items-start justify-between mb-4">
                  <p className="kpi-label leading-tight pr-2">{kpi.label}</p>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: `hsl(${accent} / 0.15)`,
                      boxShadow: `0 0 12px hsl(${accent} / 0.2)`,
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color: `hsl(${accent})` }} />
                  </div>
                </div>

                {/* Value */}
                <p className={`kpi-value ${kpi.color}`}>{kpi.value}</p>

                {/* Trend */}
                <div className="mt-3 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-[11px] text-muted-foreground leading-tight">{kpi.trend}</span>
                </div>

                {/* Bottom hover line */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `hsl(${accent})` }}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
