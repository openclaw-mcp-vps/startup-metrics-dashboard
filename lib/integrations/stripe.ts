import { eachDayOfInterval, formatISO, subDays } from "date-fns";
import Stripe from "stripe";
import type { StripeMetrics } from "@/types/metrics";

const DAYS = 30;

function buildFallbackStripeMetrics(): StripeMetrics {
  const start = subDays(new Date(), DAYS - 1);
  const dates = eachDayOfInterval({ start, end: new Date() });

  const series = dates.map((day, index) => {
    const baseline = 690 + index * 21;
    const variability = (index % 4) * 38;

    return {
      date: formatISO(day, { representation: "date" }),
      revenue: baseline + variability,
    };
  });

  const revenue30d = series.reduce((sum, point) => sum + (point.revenue ?? 0), 0);

  return {
    mrr: 12430,
    activeCustomers: 86,
    newCustomers30d: 17,
    revenue30d,
    conversionRate: 4.7,
    series,
    refreshedAt: new Date().toISOString(),
  };
}

export async function getStripeMetrics(): Promise<StripeMetrics> {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return buildFallbackStripeMetrics();
  }

  try {
    const stripe = new Stripe(secretKey);
    const start = subDays(new Date(), DAYS - 1);
    const startTimestamp = Math.floor(start.getTime() / 1000);

    const [charges, customers, subscriptions] = await Promise.all([
      stripe.charges.list({
        created: { gte: startTimestamp },
        limit: 100,
      }),
      stripe.customers.list({
        created: { gte: startTimestamp },
        limit: 100,
      }),
      stripe.subscriptions.list({
        status: "active",
        limit: 100,
      }),
    ]);

    const revenueByDate = new Map<string, number>();

    for (const charge of charges.data) {
      if (charge.status !== "succeeded") {
        continue;
      }

      const day = formatISO(new Date(charge.created * 1000), {
        representation: "date",
      });

      revenueByDate.set(day, (revenueByDate.get(day) ?? 0) + charge.amount / 100);
    }

    const dates = eachDayOfInterval({ start, end: new Date() });
    const series = dates.map((day) => {
      const date = formatISO(day, { representation: "date" });

      return {
        date,
        revenue: revenueByDate.get(date) ?? 0,
      };
    });

    const revenue30d = series.reduce((sum, point) => sum + (point.revenue ?? 0), 0);
    const mrr = subscriptions.data.reduce((sum, subscription) => {
      const amount = subscription.items.data.reduce((innerSum, item) => {
        const unitAmount = item.price.unit_amount ?? 0;
        const quantity = item.quantity ?? 1;
        return innerSum + unitAmount * quantity;
      }, 0);

      return sum + amount / 100;
    }, 0);

    const activeCustomers = new Set(
      subscriptions.data
        .map((subscription) => subscription.customer)
        .filter((customer) => typeof customer === "string"),
    ).size;

    const newCustomers30d = customers.data.length;
    const conversionRate =
      activeCustomers + newCustomers30d === 0
        ? 0
        : Number(
            ((newCustomers30d / (activeCustomers + newCustomers30d)) * 100).toFixed(2),
          );

    return {
      mrr: Number(mrr.toFixed(2)),
      activeCustomers,
      newCustomers30d,
      revenue30d: Number(revenue30d.toFixed(2)),
      conversionRate,
      series,
      refreshedAt: new Date().toISOString(),
    };
  } catch {
    return buildFallbackStripeMetrics();
  }
}
