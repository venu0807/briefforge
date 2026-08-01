import * as Sentry from "@sentry/nextjs";

export function register() {
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      debug: process.env.NODE_ENV === "development",
      integrations: [
        // Sentry.nextjsIntegration() removed — not in current @sentry/nextjs
        Sentry.httpIntegration(),
        Sentry.consoleIntegration(),
      ],
    });
  }
}

export const onRequestError = Sentry.captureRequestError;