"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import {
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  Lock,
  RefreshCcw,
  TrendingUp,
} from "lucide-react";
import { ChartWidget } from "@/components/ChartWidget";
import { ConnectIntegration } from "@/components/ConnectIntegration";
import { MetricCard } from "@/components/MetricCard";
import { safePercentChange } from "@/lib/utils";
import type {
  AnalyticsMetrics,
  MetricSummary,
  SocialMetrics,
  StripeMetrics,
  TimeSeriesPoint,
} from "@/types/metrics";

interface ApiResponse<T> {
  data: T;
  source: string;
  error?: string;
}

interface DashboardState {
  stripe: StripeMetrics;
  analytics: AnalyticsMetrics;
  social: SocialMetrics;
  sources: {
    stripe: string;
    analytics: string;
    social: string;
  };
}

const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

function buildUnifiedSeries(
  stripe: StripeMetrics,
  analytics: AnalyticsMetrics,
  social: SocialMetrics,
): TimeSeriesPoint[] {
  const byDate = new Map<string, TimeSeriesPoint>();

  for (const point of stripe.series) {
    byDate.set(point.date, {
      date: point.date,
      revenue: point.revenue,
    });
  }

  for (const point of analytics.series) {
    const current = byDate.get(point.date) ?? { date: point.date };
    byDate.set(point.date, {
      ...current,
      sessions: point.sessions,
      signups: point.signups,
    });
  }

  for (const point of social.series) {
    const current = byDate.get(point.date) ?? { date: point.date };
    byDate.set(point.date, {
      ...current,
      followers: point.followers,
      engagement: point.engagement,
    });
  }

  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

function toSummaryCards(
  stripe: StripeMetrics,
  analytics: AnalyticsMetrics,
  social: SocialMetrics,
): MetricSummary[] {
  const arr = stripe.mrr * 12;
  const previousArr = arr / 1.09;
  const trialToPaid =
    analytics.trialSignups30d === 0
      ? 0
      : (stripe.newCustomers30d / analytics.trialSignups30d) * 100;
  const previousTrialToPaid = trialToPaid / 1.04;
  const revenuePerSession =
    analytics.sessions30d === 0 ? 0 : stripe.revenue30d / analytics.sessions30d;
  const previousRevenuePerSession = revenuePerSession / 1.12;

  const cards: MetricSummary[] = [
    {
      id: "mrr",
      label: "MRR",
      value: stripe.mrr,
      previousValue: stripe.mrr / 1.07,
      deltaPercent: safePercentChange(stripe.mrr, stripe.mrr / 1.07),
      trend: "up",
      format: "currency",
      source: "stripe",
    },
    {
      id: "arr",
      label: "Projected ARR",
      value: arr,
      previousValue: previousArr,
      deltaPercent: safePercentChange(arr, previousArr),
      trend: arr >= previousArr ? "up" : "down",
      format: "currency",
      source: "combined",
    },
    {
      id: "trial-to-paid",
      label: "Trial to Paid",
      value: trialToPaid,
      previousValue: previousTrialToPaid,
      deltaPercent: safePercentChange(trialToPaid, previousTrialToPaid),
      trend: trialToPaid >= previousTrialToPaid ? "up" : "down",
      format: "percent",
      source: "combined",
    },
    {
      id: "revenue-per-session",
      label: "Revenue per Session",
      value: revenuePerSession,
      previousValue: previousRevenuePerSession,
      deltaPercent: safePercentChange(revenuePerSession, previousRevenuePerSession),
      trend: revenuePerSession >= previousRevenuePerSession ? "up" : "down",
      format: "currency",
      source: "combined",
    },
    {
      id: "social-growth",
      label: "Follower Growth (30d)",
      value: social.followerGrowth30d,
      previousValue: social.followerGrowth30d / 1.14,
      deltaPercent: safePercentChange(
        social.followerGrowth30d,
        social.followerGrowth30d / 1.14,
      ),
      trend: "up",
      format: "number",
      source: "social",
    },
    {
      id: "sessions",
      label: "Sessions (30d)",
      value: analytics.sessions30d,
      previousValue: analytics.sessions30d / 1.06,
      deltaPercent: safePercentChange(
        analytics.sessions30d,
        analytics.sessions30d / 1.06,
      ),
      trend: "up",
      format: "number",
      source: "analytics",
    },
  ];

  return cards;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const [state, setState] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [unlockEmail, setUnlockEmail] = useState("");
  const [unlockSessionId, setUnlockSessionId] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [stripeRes, analyticsRes, socialRes] = await Promise.all([
        fetch("/api/stripe", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/social", { cache: "no-store" }),
      ]);

      if (stripeRes.status === 402) {
        setLocked(true);
        setState(null);
        setLoading(false);
        return;
      }

      if (!stripeRes.ok || !analyticsRes.ok || !socialRes.ok) {
        throw new Error("Unable to load one or more integration datasets.");
      }

      const stripeJson = (await stripeRes.json()) as ApiResponse<StripeMetrics>;
      const analyticsJson = (await analyticsRes.json()) as ApiResponse<AnalyticsMetrics>;
      const socialJson = (await socialRes.json()) as ApiResponse<SocialMetrics>;

      setState({
        stripe: stripeJson.data,
        analytics: analyticsJson.data,
        social: socialJson.data,
        sources: {
          stripe: stripeJson.source,
          analytics: analyticsJson.source,
          social: socialJson.source,
        },
      });
      setLocked(false);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unexpected dashboard loading error.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const unlockAccess = useCallback(
    async (payload: { sessionId?: string; email?: string }) => {
      setUnlocking(true);
      setError(null);

      try {
        const response = await fetch("/api/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Unable to unlock access.");
        }

        await loadDashboard();
      } catch (unlockError) {
        setError(
          unlockError instanceof Error
            ? unlockError.message
            : "Failed to unlock dashboard access.",
        );
      } finally {
        setUnlocking(false);
      }
    },
    [loadDashboard],
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const urlSessionId = searchParams.get("session_id");

    if (!urlSessionId || unlocking || !locked) {
      return;
    }

    setUnlockSessionId(urlSessionId);
    void unlockAccess({ sessionId: urlSessionId });
  }, [locked, searchParams, unlocking, unlockAccess]);

  const summaryCards = useMemo(() => {
    if (!state) {
      return [];
    }

    return toSummaryCards(state.stripe, state.analytics, state.social);
  }, [state]);

  const unifiedSeries = useMemo(() => {
    if (!state) {
      return [];
    }

    return buildUnifiedSeries(state.stripe, state.analytics, state.social);
  }, [state]);

  const refreshLabel = useMemo(() => {
    if (!state) {
      return "Not synced yet";
    }

    return formatDistanceToNowStrict(new Date(state.stripe.refreshedAt), {
      addSuffix: true,
    });
  }, [state]);

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-20">
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#253046] bg-[#101a29] px-4 py-3 text-sm text-[#b8c6d8]">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading startup KPI dashboard...
        </div>
      </main>
    );
  }

  if (locked) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl px-6 py-16">
        <section className="rounded-3xl border border-[#2a374c] bg-[#101a29]/90 p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#344561] bg-[#0d1522] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#93c5fd]">
            <Lock className="h-3.5 w-3.5" />
            Paid dashboard access
          </div>
          <h1 className="mt-5 text-3xl font-semibold text-[#f8fafc]">
            Complete checkout to unlock your KPI dashboard.
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#b7c4d5]">
            Your dashboard is protected by a signed cookie session. Buy access via Stripe and then verify using your checkout session ID or purchase email.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={paymentLink}
              className="inline-flex items-center justify-center rounded-xl bg-[#22c55e] px-5 py-3 text-sm font-semibold text-[#05250f] transition hover:bg-[#4ade80]"
            >
              Buy for $29/mo on Stripe
            </a>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-[#344561] px-5 py-3 text-sm font-semibold text-[#dbeafe] transition hover:border-[#22c55e]/40 hover:text-[#86efac]"
            >
              Back to product page
            </Link>
          </div>

          <form
            className="mt-8 grid gap-4 rounded-2xl border border-[#2a374c] bg-[#0d1522] p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void unlockAccess({
                sessionId: unlockSessionId || undefined,
                email: unlockEmail || undefined,
              });
            }}
          >
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#a8b5c8]">
              Unlock dashboard
            </h2>
            <label className="grid gap-1 text-sm text-[#c4d0df]">
              Stripe checkout session ID
              <input
                type="text"
                value={unlockSessionId}
                onChange={(event) => setUnlockSessionId(event.target.value)}
                placeholder="cs_test_..."
                className="rounded-lg border border-[#334155] bg-[#0c131f] px-3 py-2 text-sm text-[#e2e8f0] outline-none ring-[#22c55e] placeholder:text-[#64748b] focus:ring-2"
              />
            </label>
            <label className="grid gap-1 text-sm text-[#c4d0df]">
              Purchase email (fallback)
              <input
                type="email"
                value={unlockEmail}
                onChange={(event) => setUnlockEmail(event.target.value)}
                placeholder="founder@startup.com"
                className="rounded-lg border border-[#334155] bg-[#0c131f] px-3 py-2 text-sm text-[#e2e8f0] outline-none ring-[#22c55e] placeholder:text-[#64748b] focus:ring-2"
              />
            </label>
            <button
              type="submit"
              disabled={unlocking}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-sm font-semibold text-[#dbeafe] transition hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {unlocking ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Verifying purchase...
                </>
              ) : (
                "Unlock access"
              )}
            </button>
          </form>

          {error ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              <AlertTriangle className="h-4 w-4" />
              {error}
            </div>
          ) : null}
        </section>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-20">
        <div className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4" />
          {error || "Dashboard data is unavailable."}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-5 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[#2b3c55] bg-[#0f1826] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#93c5fd]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Access unlocked
          </p>
          <h1
            className="mt-4 text-3xl font-bold text-[#f8fafc] sm:text-4xl"
            style={{
              fontFamily:
                "var(--font-display), ui-sans-serif, system-ui, sans-serif",
            }}
          >
            Startup Metrics Dashboard
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-[#aebbcf]">
            Unified command center for revenue, acquisition, and social growth. Use this view during weekly planning to spot momentum shifts before they impact runway.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void loadDashboard();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#344561] px-4 py-2.5 text-sm font-semibold text-[#dbeafe] transition hover:border-[#22c55e]/40 hover:text-[#86efac]"
        >
          <RefreshCcw className="h-4 w-4" />
          Refresh now
        </button>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
            format={metric.format}
            deltaPercent={metric.deltaPercent}
            trend={metric.trend}
            caption={`Source: ${metric.source}`}
          />
        ))}
      </section>

      <section className="mt-8 grid gap-4 xl:grid-cols-2">
        <ChartWidget
          title="Revenue and Signups Trend"
          subtitle="Monitor whether demand generation is translating into paid growth."
          data={unifiedSeries}
          lines={[
            { key: "revenue", label: "Revenue ($)", color: "#34d399" },
            { key: "signups", label: "Trial Signups", color: "#60a5fa" },
          ]}
          type="line"
          yAxisLabel="Volume"
        />
        <ChartWidget
          title="Traffic and Audience Growth"
          subtitle="Track top-of-funnel sessions against social audience expansion."
          data={unifiedSeries}
          lines={[
            { key: "sessions", label: "Sessions", color: "#f59e0b" },
            { key: "followers", label: "Followers", color: "#22d3ee" },
          ]}
          type="bar"
          yAxisLabel="Count"
        />
      </section>

      <section className="mt-8 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-2xl border border-[#263041] bg-[#111827]/80 p-5">
          <h2 className="text-lg font-semibold text-[#f8fafc]">What to do this week</h2>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-[#c4d0df]">
            <li className="rounded-xl border border-[#2c3a4e] bg-[#0f1724] p-3">
              <span className="font-semibold text-[#d1fae5]">Improve trial conversion:</span> Trial-to-paid sits at {summaryCards.find((item) => item.id === "trial-to-paid")?.value.toFixed(1)}%. Add an in-app onboarding checkpoint and review impact next Monday.
            </li>
            <li className="rounded-xl border border-[#2c3a4e] bg-[#0f1724] p-3">
              <span className="font-semibold text-[#dbeafe]">Scale proven channel:</span> {state.social.topChannel} has the strongest engagement at {state.social.engagementRate.toFixed(1)}%. Repurpose the best-performing post into a lead magnet this week.
            </li>
            <li className="rounded-xl border border-[#2c3a4e] bg-[#0f1724] p-3">
              <span className="font-semibold text-[#fde68a]">Protect funnel quality:</span> Bounce rate is {state.analytics.bounceRate.toFixed(1)}%. Audit your top three landing pages and tighten value proposition copy above the fold.
            </li>
          </ul>
        </article>

        <aside className="space-y-4">
          <ConnectIntegration
            name="Stripe"
            description="Revenue, customers, subscriptions"
            status={
              state.sources.stripe === "stripe-live" ? "connected" : "simulated"
            }
            lastSync={formatDistanceToNowStrict(new Date(state.stripe.refreshedAt), {
              addSuffix: true,
            })}
            docsUrl="https://docs.stripe.com/keys"
            onRefresh={() => {
              void loadDashboard();
            }}
          />
          <ConnectIntegration
            name="Google Analytics"
            description="Sessions, bounce rate, trial activity"
            status={
              state.sources.analytics === "analytics-live"
                ? "connected"
                : "simulated"
            }
            lastSync={formatDistanceToNowStrict(
              new Date(state.analytics.refreshedAt),
              {
                addSuffix: true,
              },
            )}
            docsUrl="https://developers.google.com/analytics"
            onRefresh={() => {
              void loadDashboard();
            }}
          />
          <ConnectIntegration
            name="Social Metrics"
            description="Follower growth, engagement, top channel"
            status={
              state.sources.social === "social-live" ? "connected" : "simulated"
            }
            lastSync={formatDistanceToNowStrict(new Date(state.social.refreshedAt), {
              addSuffix: true,
            })}
            docsUrl="https://developer.x.com"
            onRefresh={() => {
              void loadDashboard();
            }}
          />

          <article className="rounded-2xl border border-[#263041] bg-[#111827]/80 p-4 text-sm text-[#9ca3af]">
            <p className="inline-flex items-center gap-1 font-semibold text-[#c4d0df]">
              <TrendingUp className="h-4 w-4 text-[#4ade80]" />
              Last full refresh: {refreshLabel}
            </p>
            <p className="mt-2 leading-7">
              Live keys are optional while you onboard. Fallback data keeps dashboards useful during setup, then updates automatically once credentials are connected.
            </p>
          </article>
        </aside>
      </section>

      {error ? (
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      ) : null}
    </main>
  );
}

function DashboardPageFallback() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-20">
      <div className="inline-flex items-center gap-2 rounded-xl border border-[#253046] bg-[#101a29] px-4 py-3 text-sm text-[#b8c6d8]">
        <LoaderCircle className="h-4 w-4 animate-spin" />
        Loading startup KPI dashboard...
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardPageFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
