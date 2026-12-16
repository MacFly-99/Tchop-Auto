"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ConditionBreakdownItem } from "@/types";

const CONDITION_COLORS: Record<string, string> = {
  origine: "#ea580c",
  adaptable: "#2563eb",
  occasion: "#f59e0b",
  reconditionne: "#10b981",
};

const CONDITION_LABELS: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

interface TooltipPayloadItem {
  payload: { name: string; value: number };
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-bold text-foreground">{item.name}</p>
      <p className="text-foreground/70">
        {item.value} pièce{item.value > 1 ? "s" : ""}
      </p>
    </div>
  );
}

interface StatsDonutChartProps {
  data: ConditionBreakdownItem[];
}

export default function StatsDonutChart({ data }: StatsDonutChartProps) {
  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({
      name: CONDITION_LABELS[d.condition] || d.condition,
      value: d.count,
      color: CONDITION_COLORS[d.condition] || "#6b7280",
    }));

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-4">
        Répartition par état
      </h3>

      {total === 0 ? (
        <div className="h-70 flex items-center justify-center text-foreground/40 text-sm">
          Aucune donnée
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <ul className="space-y-2 text-sm min-w-40">
            {chartData.map((item) => (
              <li key={item.name} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-foreground/80">{item.name}</span>
                <span className="font-bold text-foreground ml-auto">
                  {item.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
