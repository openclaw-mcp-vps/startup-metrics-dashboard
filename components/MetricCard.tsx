import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: number;
  format: "currency" | "number" | "percent";
  deltaPercent: number;
  trend: "up" | "down" | "flat";
  caption: string;
}

function formatMetricValue(value: number, format: MetricCardProps["format"]) {
  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value);
    case "percent":
      return `${value.toFixed(1)}%`;
    default:
      return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
      }).format(value);
  }
}

export function MetricCard({
  label,
  value,
  format,
  deltaPercent,
  trend,
  caption,
}: MetricCardProps) {
  const TrendIcon =
    trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : ArrowRight;

  return (
    <article className="rounded-2xl border border-[#263041] bg-[#111827]/80 p-5 backdrop-blur-sm">
      <p className="text-sm font-medium uppercase tracking-wide text-[#9ca3af]">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-[#e6edf3]">
        {formatMetricValue(value, format)}
      </p>
      <p
        className={cn(
          "mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
          trend === "up" && "bg-emerald-500/15 text-emerald-300",
          trend === "down" && "bg-rose-500/15 text-rose-300",
          trend === "flat" && "bg-slate-400/15 text-slate-300",
        )}
      >
        <TrendIcon className="h-3.5 w-3.5" />
        {Math.abs(deltaPercent).toFixed(1)}% vs prior period
      </p>
      <p className="mt-2 text-xs text-[#8b97a8]">{caption}</p>
    </article>
  );
}
