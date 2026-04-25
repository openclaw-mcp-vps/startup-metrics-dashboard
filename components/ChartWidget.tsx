"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartLine {
  key: string;
  label: string;
  color: string;
}

interface ChartWidgetProps {
  title: string;
  subtitle: string;
  data: Array<Record<string, number | string | undefined>>;
  lines: ChartLine[];
  type?: "line" | "bar";
  yAxisLabel?: string;
}

export function ChartWidget({
  title,
  subtitle,
  data,
  lines,
  type = "line",
  yAxisLabel,
}: ChartWidgetProps) {
  return (
    <section className="rounded-2xl border border-[#263041] bg-[#111827]/80 p-5 backdrop-blur-sm">
      <header className="mb-4">
        <h3 className="text-lg font-semibold text-[#e6edf3]">{title}</h3>
        <p className="text-sm text-[#9ca3af]">{subtitle}</p>
      </header>

      <div className="h-72 w-full">
        <ResponsiveContainer>
          {type === "bar" ? (
            <BarChart data={data} margin={{ left: 0, right: 8, top: 12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#263041" />
              <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                label={
                  yAxisLabel
                    ? {
                        value: yAxisLabel,
                        angle: -90,
                        position: "insideLeft",
                        fill: "#9ca3af",
                      }
                    : undefined
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#263041",
                  borderRadius: "12px",
                  color: "#e6edf3",
                }}
              />
              <Legend />
              {lines.map((line) => (
                <Bar
                  key={line.key}
                  dataKey={line.key}
                  name={line.label}
                  fill={line.color}
                  radius={[8, 8, 0, 0]}
                />
              ))}
            </BarChart>
          ) : (
            <LineChart data={data} margin={{ left: 0, right: 8, top: 12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#263041" />
              <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                label={
                  yAxisLabel
                    ? {
                        value: yAxisLabel,
                        angle: -90,
                        position: "insideLeft",
                        fill: "#9ca3af",
                      }
                    : undefined
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#263041",
                  borderRadius: "12px",
                  color: "#e6edf3",
                }}
              />
              <Legend />
              {lines.map((line) => (
                <Line
                  key={line.key}
                  type="monotone"
                  dataKey={line.key}
                  name={line.label}
                  stroke={line.color}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
