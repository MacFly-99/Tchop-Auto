"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface BarItem {
  name: string;
  value: number;
}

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
      <p className="text-foreground/70">{item.value}</p>
    </div>
  );
}

interface StatsBarChartProps {
  title: string;
  data: BarItem[];
  orientation?: "horizontal" | "vertical";
  color?: string;
  emptyMessage?: string;
}

export default function StatsBarChart({
  title,
  data,
  orientation = "horizontal",
  color = "#ea580c",
  emptyMessage = "Aucune donnée",
}: StatsBarChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.value > 0);
  const isHorizontal = orientation === "horizontal";
  const axisTick = { fontSize: 11, fill: "var(--foreground)" };

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-4">
        {title}
      </h3>

      {!hasData ? (
        <div className="h-70 flex items-center justify-center text-foreground/40 text-sm">
          {emptyMessage}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={data}
            layout={isHorizontal ? "vertical" : "horizontal"}
            margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
          >
            {isHorizontal ? (
              <>
                <XAxis
                  type="number"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                  width={130}
                  interval={0}
                />
              </>
            ) : (
              <>
                <XAxis
                  type="category"
                  dataKey="name"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  type="number"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
              </>
            )}
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(0,0,0,0.05)" }}
            />
            <Bar dataKey="value" radius={[4, 4, 4, 4]}>
              {data.map((_, i) => (
                <Cell key={i} fill={color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
