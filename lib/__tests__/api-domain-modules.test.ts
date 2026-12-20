import { afterEach, expect, describe, it, vi } from "vitest";
import { fetchInvoiceAnnouncements } from "@/lib/api/invoiceAnnouncements";
import { fetchIssuerBlacklist } from "@/lib/api/issuerBlacklist";
import { fetchOnboardingBonus } from "@/lib/api/investorOnboarding";
import { fetchReferralTier } from "@/lib/api/referralTiers";
import * as legacy from "@/lib/api";

afterEach(() => vi.unstubAllGlobals());

describe("extracted API domain modules", () => {
  it("keeps old imports compatible without wrapping or duplicating functions", () => {
    expect(legacy.fetchInvoiceAnnouncements).toBe(fetchInvoiceAnnouncements);
    expect(legacy.fetchIssuerBlacklist).toBe(fetchIssuerBlacklist);
    expect(legacy.fetchOnboardingBonus).toBe(fetchOnboardingBonus);
    expect(legacy.fetchReferralTier).toBe(fetchReferralTier);
  });

  it("keeps invoice IDs and cursor values encoded", async () => {
    const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify({ announcements: [], has_more: false })));
    vi.stubGlobal("fetch", fn);
    await expect(fetchInvoiceAnnouncements("x/y", "a&b", 4)).resolves.toEqual({ announcements: [], has_more: false });
    expect(fn.mock.calls[0][0]).toMatch(/\/invoices\/x%2Fy\/announcements\?limit=4&cursor=a%26b$/);
  });

  it("preserves original absent-record semantics for issuer and investor endpoints", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(null, { status: 404 })));
    await expect(fetchIssuerBlacklist("wallet")).resolves.toEqual({
      is_blacklisted: false, reason: null, blacklisted_at: null,
    });
    await expect(fetchOnboardingBonus("wallet")).resolves.toBeNull();
  });

  it("preserves successful tier parsing and failure reporting", async () => {
    const result = { tier: "standard", cumulative_referred_volume: 0, tiers: [] };
    const fn = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(result)))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fn);
    await expect(fetchReferralTier("shared/wallet")).resolves.toEqual(result);
    expect(fn.mock.calls[0][0]).toMatch(/\/referrals\/shared%2Fwallet\/tier$/);
    await expect(fetchReferralTier("wallet")).rejects.toThrow("Failed to fetch referral tier");
  });
});
