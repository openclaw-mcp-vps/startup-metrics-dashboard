import { NextRequest, NextResponse } from "next/server";
import { getAccessFromRequest } from "@/lib/auth";
import { getSocialMetrics } from "@/lib/integrations/social";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const access = getAccessFromRequest(req);

  if (!access) {
    return NextResponse.json(
      { error: "Access locked. Purchase required." },
      { status: 402 },
    );
  }

  const metrics = await getSocialMetrics();

  return NextResponse.json({
    data: metrics,
    source: process.env.SOCIAL_METRICS_ENDPOINT
      ? "social-live"
      : "social-fallback",
  });
}
