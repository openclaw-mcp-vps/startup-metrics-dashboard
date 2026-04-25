import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  DollarSign,
  Layers,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

export const metadata: Metadata = {
  title: "All-in-one Startup KPI Dashboard",
  description:
    "Unify Stripe, Google Analytics, and social growth metrics in one founder-grade KPI dashboard.",
  openGraph: {
    title: "Startup Metrics Dashboard",
    description:
      "Stop context switching across tools and run your startup from one KPI dashboard.",
    url: "/",
  },
};

const painPoints = [
  {
    title: "Context switching kills focus",
    copy: "Revenue is in Stripe, top-of-funnel is in GA4, and growth signals are scattered across social tools.",
  },
  {
    title: "Missed inflection points",
    copy: "When metrics live in silos, founders detect churn, CAC spikes, or slowdown trends too late.",
  },
  {
    title: "No single source of truth",
    copy: "Decision-making drifts when every teammate reports from a different dashboard snapshot.",
  },
];

const features = [
  {
    icon: DollarSign,
    title: "Revenue Reality",
    copy: "Track MRR, active customers, and 30-day revenue momentum from Stripe in one panel.",
  },
  {
    icon: Activity,
    title: "Acquisition Signals",
    copy: "See sessions, trial signups, bounce rate, and session quality from Google Analytics.",
  },
  {
    icon: BarChart3,
    title: "Growth Channel Pulse",
    copy: "Overlay follower growth and engagement to spot channels driving demand efficiently.",
  },
  {
    icon: Layers,
    title: "Unified Executive View",
    copy: "Compare revenue, traffic, and social lift side by side to prioritize weekly bets.",
  },
];

const faqs = [
  {
    q: "How fast can I get value?",
    a: "Most founders connect Stripe first and get meaningful revenue trend visibility in under 10 minutes. Analytics and social integrations can be added incrementally.",
  },
  {
    q: "Is checkout handled on my site?",
    a: "No. Billing runs through Stripe hosted checkout via your payment link so card handling stays on Stripe.",
  },
  {
    q: "Can small teams use one subscription?",
    a: "Yes. The $29 plan is designed for solo founders and lean teams that need shared KPI clarity without enterprise BI overhead.",
  },
  {
    q: "What happens if an integration fails?",
    a: "Each integration card exposes connection status and sync health, so you can quickly fix credentials without losing dashboard context.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      <section className="relative overflow-hidden border-b border-[#1f2937]">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#273042] bg-[#101a29] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#7dd3fc]">
            <Rocket className="h-3.5 w-3.5" />
            Startup-growth intelligence for founders
          </div>

          <div className="mt-8 grid gap-12 md:grid-cols-[1.15fr_0.85fr] md:items-end">
            <div>
              <h1
                className="text-4xl font-bold leading-tight sm:text-5xl"
                style={{
                  fontFamily:
                    "var(--font-display), ui-sans-serif, system-ui, sans-serif",
                }}
              >
                All-in-one startup KPI dashboard for founders who need one source of truth.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#b6c2d2]">
                Startup Metrics Dashboard aggregates Stripe revenue, Google Analytics acquisition data, and social growth performance into one operational cockpit so you can make faster weekly decisions.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={paymentLink}
                  className="inline-flex items-center justify-center rounded-xl bg-[#22c55e] px-6 py-3 text-sm font-semibold text-[#06210f] transition hover:bg-[#4ade80]"
                >
                  Buy now for $29/mo
                </a>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-xl border border-[#334155] px-6 py-3 text-sm font-semibold text-[#dbeafe] transition hover:border-[#22c55e]/50 hover:text-[#86efac]"
                >
                  View live dashboard
                </Link>
              </div>
              <p className="mt-3 text-xs text-[#8b97a8]">
                After purchase, set Stripe success redirect to{" "}
                <code>/dashboard?session_id={"{CHECKOUT_SESSION_ID}"}</code> to
                auto-unlock access.
              </p>
            </div>

            <aside className="rounded-2xl border border-[#243244] bg-[#101924]/80 p-5 shadow-2xl shadow-[#0d1117]/70">
              <p className="text-sm font-semibold uppercase tracking-wide text-[#93c5fd]">
                Founder control panel
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#c9d5e5]">
                <li className="rounded-xl border border-[#243244] bg-[#0f1723] p-3">
                  Weekly recurring revenue trend and churn pressure
                </li>
                <li className="rounded-xl border border-[#243244] bg-[#0f1723] p-3">
                  Acquisition quality: sessions, bounce, trial velocity
                </li>
                <li className="rounded-xl border border-[#243244] bg-[#0f1723] p-3">
                  Social growth signals tied back to business outcomes
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2
          className="text-3xl font-semibold"
          style={{ fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif" }}
        >
          Why founders lose momentum
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {painPoints.map((item) => (
            <article key={item.title} className="rounded-2xl border border-[#243244] bg-[#121a26] p-5">
              <h3 className="text-lg font-semibold text-[#f8fafc]">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#aebbcf]">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[#1f2937] bg-[#0d1522]/65">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2
            className="text-3xl font-semibold"
            style={{ fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif" }}
          >
            Built for startup-growth teams
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-[#243244] bg-[#111b2a] p-5"
              >
                <feature.icon className="h-6 w-6 text-[#34d399]" />
                <h3 className="mt-3 text-lg font-semibold text-[#f8fafc]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#aebbcf]">{feature.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-16">
        <h2
          className="text-3xl font-semibold"
          style={{ fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif" }}
        >
          Straightforward pricing
        </h2>

        <Card className="mt-8 max-w-xl rounded-3xl border-[#2d3a4f] bg-[#111b2a]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-[#7dd3fc]">
              Growth plan
            </CardTitle>
            <CardDescription className="mt-2 text-4xl font-bold text-[#ecfeff]">
              $29/month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-7 text-[#b8c6d8]">
              Designed for solo founders and small startup teams that need fast
              metric clarity without enterprise data stack overhead.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[#dbe7f7]">
              <li>Unified Stripe, GA4, and social KPI dashboard</li>
              <li>Secure server-side integration routes</li>
              <li>Cookie-based gated dashboard access</li>
              <li>Integration health and sync visibility</li>
            </ul>
            <a
              href={paymentLink}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#22c55e] px-5 py-3 text-sm font-semibold text-[#04230e] transition hover:bg-[#4ade80]"
            >
              Start for $29/mo
            </a>
          </CardContent>
        </Card>
      </section>

      <section className="border-y border-[#1f2937] bg-[#0d1522]/55">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2
            className="text-3xl font-semibold"
            style={{ fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif" }}
          >
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {faqs.map((item) => (
              <article key={item.q} className="rounded-2xl border border-[#243244] bg-[#111b2a] p-5">
                <h3 className="text-base font-semibold text-[#f8fafc]">{item.q}</h3>
                <p className="mt-2 text-sm leading-7 text-[#b6c2d2]">{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#243244] bg-[#101924] p-5">
          <div className="flex items-center gap-2 text-sm text-[#9ca3af]">
            <ShieldCheck className="h-4 w-4 text-[#4ade80]" />
            Secure data access through server-side routes and signed access cookies
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-[#334155] px-4 py-2 text-sm font-semibold text-[#dbeafe] transition hover:border-[#22c55e]/40 hover:text-[#86efac]"
          >
            Go to dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
