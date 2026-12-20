import { API_BASE } from "./shared";

// ---------------------------------------------------------------------------
// Issuer blacklist
// ---------------------------------------------------------------------------

export interface IssuerBlacklistStatus {
  is_blacklisted: boolean;
  reason: string | null;
  blacklisted_at: string | null;
}

export async function fetchIssuerBlacklist(
  wallet: string,
): Promise<IssuerBlacklistStatus> {
  const res = await fetch(
    `${API_BASE}/issuers/${encodeURIComponent(wallet)}/blacklist`,
  );
  if (res.status === 404)
    return { is_blacklisted: false, reason: null, blacklisted_at: null };
  if (!res.ok) throw new Error("Failed to fetch issuer blacklist status");
  const raw = await res.json();
  return {
    is_blacklisted: Boolean(raw.is_blacklisted ?? raw.isBlacklisted),
    reason: raw.reason ?? null,
    blacklisted_at: raw.blacklisted_at ?? raw.blacklistedAt ?? null,
  };
}
