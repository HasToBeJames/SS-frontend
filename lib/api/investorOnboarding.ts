import { API_BASE } from "./shared";

/* ─── Investor onboarding bonus (#529) ─────────────────────────────────────── */

export interface OnboardingBonus {
  /** `true` once the wallet has claimed the bonus on its first investment. */
  is_claimed: boolean;
  /** Bonus yield in basis points; the chip falls back to 50 (0.5%) when absent. */
  bonus_yield_bps?: number;
}

/** Resolves `null` when the backend has no record of the wallet (404). */
export async function fetchOnboardingBonus(
  wallet: string,
): Promise<OnboardingBonus | null> {
  const res = await fetch(
    `${API_BASE}/investors/${encodeURIComponent(wallet)}/onboarding-bonus`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch onboarding bonus");
  return res.json();
}
