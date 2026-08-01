import * as Sentry from "@sentry/nextjs";
import { env } from "./env";

export function initSentry() {
  if (!env.SENTRY_DSN) {
    console.warn("SENTRY_DSN not configured, skipping Sentry initialization");
    return;
  }

  Sentry.init({
    dsn: env.SENTRY_DSN,
    tracesSampleRate: env.NODE_ENV === "production" ? 0.1 : 1.0,
    debug: env.NODE_ENV === "development",
    environment: env.NODE_ENV,
    enabled: env.NODE_ENV !== "development" || !!env.SENTRY_DSN,
    integrations: [
      // Sentry.nextjsIntegration() removed — not in current @sentry/nextjs
      Sentry.httpIntegration(),
      Sentry.consoleIntegration(),
    ],
    beforeSend(event, hint) {
      if (event.exception) {
        const error = hint.originalException;
        if (error instanceof Error && error.message.includes("rate limit")) {
          return null;
        }
      }
      return event;
    },
  });
}

export function captureException(error: unknown, context?: Record<string, unknown>) {
  if (!env.SENTRY_DSN) {
    console.error("Error (Sentry not configured):", error, context);
    return;
  }
  Sentry.captureException(error, { extra: context });
}

export function captureMessage(message: string, level: Sentry.SeverityLevel = "info", context?: Record<string, unknown>) {
  if (!env.SENTRY_DSN) return;
  Sentry.captureMessage(message, { level, extra: context });
}

export function setUserContext(user: { id: string; email?: string; name?: string } | null) {
  if (!env.SENTRY_DSN) return;
  Sentry.setUser(user);
}

export function addBreadcrumb(breadcrumb: Sentry.Breadcrumb) {
  if (!env.SENTRY_DSN) return;
  Sentry.addBreadcrumb(breadcrumb);
}

export const sentry = Sentry;