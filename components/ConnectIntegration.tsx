"use client";

import { ExternalLink, RefreshCw } from "lucide-react";

interface ConnectIntegrationProps {
  name: string;
  status: "connected" | "needs_attention" | "simulated";
  description: string;
  lastSync: string;
  docsUrl?: string;
  onRefresh?: () => void;
}

const statusStyles: Record<ConnectIntegrationProps["status"], string> = {
  connected: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  needs_attention: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  simulated: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
};

const statusLabel: Record<ConnectIntegrationProps["status"], string> = {
  connected: "Connected",
  needs_attention: "Needs attention",
  simulated: "Fallback data",
};

export function ConnectIntegration({
  name,
  status,
  description,
  lastSync,
  docsUrl,
  onRefresh,
}: ConnectIntegrationProps) {
  return (
    <article className="rounded-2xl border border-[#263041] bg-[#111827]/80 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-[#e6edf3]">
            {name}
          </h4>
          <p className="mt-1 text-sm text-[#9ca3af]">{description}</p>
        </div>
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}
        >
          {statusLabel[status]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8b97a8]">
        <span>Last sync: {lastSync}</span>
        <div className="flex items-center gap-2">
          {onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1 rounded-lg border border-[#334155] px-2.5 py-1.5 font-medium text-[#cbd5e1] transition hover:border-[#4ade80]/40 hover:text-[#d1fae5]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          ) : null}
          {docsUrl ? (
            <a
              href={docsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#334155] px-2.5 py-1.5 font-medium text-[#cbd5e1] transition hover:border-[#4ade80]/40 hover:text-[#d1fae5]"
            >
              Setup
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
