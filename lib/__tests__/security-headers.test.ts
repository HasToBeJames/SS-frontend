import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config.mjs";
import { buildPreferencesScript } from "@/lib/preferences-script";
import { makeSecurityHeaders, preferencesScriptHash } from "../security-headers.mjs";

describe("frontend security headers", () => {
  it("attaches the four baseline headers plus report-only CSP to every route", async () => {
    const rules = await nextConfig.headers();
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe("/:path*");
    expect(rules[0].headers.filter(({ key }) => !key.includes("Content-Security-Policy"))).toEqual([
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ]);
    expect(rules[0].headers.some(({ key }) => key === "Content-Security-Policy")).toBe(false);
  });

  it("pins the exact first-paint preferences script without allowing arbitrary inline scripts", () => {
    const digest = createHash("sha256").update(buildPreferencesScript()).digest("base64");
    expect(preferencesScriptHash).toBe("'sha256-" + digest + "'");
    const csp = makeSecurityHeaders({ NODE_ENV: "production" }).at(-1)?.value ?? "";
    expect(csp.split("; ").find((part) => part.startsWith("script-src "))).toBe(
      "script-src 'self' " + preferencesScriptHash,
    );
  });

  it("allows configured origins, not credentials, paths or broad extension privileges", () => {
    const csp = makeSecurityHeaders({
      NODE_ENV: "production",
      NEXT_PUBLIC_API_URL: "https://api.example.test/v1?private=query",
      NEXT_PUBLIC_SENTRY_DSN: "https://public-key@observability.example.test/123",
      NEXT_PUBLIC_STELLAR_HORIZON_URL: "https://horizon.example.test/transactions",
      NEXT_PUBLIC_PRICE_HORIZON_URL: "http://insecure.example.test/",
    }).at(-1)?.value ?? "";
    const connections = csp.split("; ").find((part) => part.startsWith("connect-src ")) ?? "";
    expect(connections).toContain("https://api.example.test");
    expect(connections).toContain("https://observability.example.test");
    expect(connections).toContain("https://horizon.example.test");
    expect(csp).not.toMatch(/private=query|public-key|insecure\.example|chrome-extension:/);
  });
});
