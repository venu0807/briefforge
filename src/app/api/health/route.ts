import { NextRequest, NextResponse } from "next/server";
import { healthCheck } from "@/lib/db";
import { checkGeminiHealth } from "@/lib/ai";
import { checkAuthHealth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  const [dbHealth, geminiHealth, authHealth] = await Promise.allSettled([
    healthCheck(),
    checkGeminiHealth(),
    checkAuthHealth(),
  ]);

  const checks = {
    database: dbHealth.status === "fulfilled" && dbHealth.value.database,
    gemini: geminiHealth.status === "fulfilled" && geminiHealth.value.healthy,
    auth: authHealth.status === "fulfilled" && authHealth.value.configured,
  };

  const allHealthy = Object.values(checks).every(Boolean);
  const duration = Date.now() - startTime;

  const status = allHealthy ? 200 : 503;

  return NextResponse.json(
    {
      status: allHealthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      duration_ms: duration,
      checks,
    },
    { status }
  );
}