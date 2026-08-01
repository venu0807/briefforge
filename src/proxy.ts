import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkIpRateLimit, getRateLimitHeaders } from "@/lib/rate-limit";
import { env } from "./lib/env";

const PUBLIC_PATHS = ["/", "/api/health", "/api/auth", "/_next", "/favicon.ico"];
const API_PATHS = ["/api/generate-brief", "/api/briefs"];

function isPublicPath(path: string): boolean {
  return PUBLIC_PATHS.some((p) => path.startsWith(p));
}

function isApiPath(path: string): boolean {
  return API_PATHS.some((p) => path.startsWith(p));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // Security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );

  // CSP header
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.googleapis.com https://*.upstash.io https://*.sentry.io",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  response.headers.set("Content-Security-Policy", csp);

  // Rate limiting for API routes
  if (isApiPath(pathname) && request.method !== "GET") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
               request.headers.get("x-real-ip") ||
               "unknown";

    const rateLimit = await checkIpRateLimit(ip);
    const headers = getRateLimitHeaders(rateLimit);

    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    if (!rateLimit.success) {
      return new NextResponse(
        JSON.stringify({ error: { code: "RATE_LIMITED", message: "Too many requests" } }),
        { status: 429, headers: { ...headers, "Content-Type": "application/json" } }
      );
    }
  }

  // Auth protection for dashboard
  if (pathname.startsWith("/dashboard")) {
    const sessionCookie = request.cookies.get("next-auth.session-token") ||
                         request.cookies.get("__Secure-next-auth.session-token");

    if (!sessionCookie) {
      const url = new URL("/", request.url);
      url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
