import { NextRequest, NextResponse } from "next/server";
import { getAccessFromRequest } from "@/lib/auth";
import { getAnalyticsMetrics } from "@/lib/integrations/analytics";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const access = getAccessFromRequest(req);

  if (!access) {
    return NextResponse.json(
      { error: "Access locked. Purchase required." },
      { status: 402 },
    );
  }

  const metrics = await getAnalyticsMetrics();

  return NextResponse.json({
    data: metrics,
    source: process.env.GOOGLE_ANALYTICS_PROPERTY_ID
      ? "analytics-live"
      : "analytics-fallback",
  });
}
