// Hash of the exact pre-paint display preference script. The test enforces parity
// with buildPreferencesScript() so a routine preference edit cannot drift silently.
export const preferencesScriptHash = "'sha256-bkwnXP9l5kgVfnLI/XUEmMgjsy6tjOJxb65w10/JS40='";

function networkOrigin(value, development) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    if (url.protocol === "https:" || (development && url.protocol === "http:")) {
      return url.origin;
    }
  } catch { /* relative requests use 'self' */ }
  return null;
}

export function makeSecurityHeaders(env = process.env) {
  const development = env.NODE_ENV === "development";
  const connections = new Set([
    "'self'",
    "https://horizon.stellar.org",
    "https://horizon-testnet.stellar.org",
    ...[
      env.NEXT_PUBLIC_API_URL,
      env.NEXT_PUBLIC_STELLAR_HORIZON_URL,
      env.NEXT_PUBLIC_PRICE_HORIZON_URL,
      env.NEXT_PUBLIC_SENTRY_DSN
        ? (() => {
            try { return new URL(env.NEXT_PUBLIC_SENTRY_DSN).origin; }
            catch { return null; }
          })()
        : null,
    ].map((source) => networkOrigin(source, development)).filter(Boolean),
  ]);

  const policy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'self'",
    "script-src 'self' " + preferencesScriptHash + (development ? " 'unsafe-eval'" : ""),
    "script-src-attr 'none'",
    // Tailwind states, chart layout and user preferences set inline styles.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "worker-src 'self' blob:",
    "connect-src " + [...connections].join(" "),
  ].join("; ");

  return [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Content-Security-Policy-Report-Only", value: policy },
  ];
}
