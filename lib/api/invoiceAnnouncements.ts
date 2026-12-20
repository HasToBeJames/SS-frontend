import { API_BASE } from "./shared";

// ---------------------------------------------------------------------------
// Issuer announcements (#502)
// ---------------------------------------------------------------------------

export const ANNOUNCEMENT_CATEGORIES = [
  "update",
  "milestone",
  "warning",
  "event",
] as const;

export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];

export interface InvoiceAnnouncement {
  id: string;
  category: AnnouncementCategory;
  title: string;
  /** ISO timestamp the announcement was posted on-chain. */
  created_at: string;
  /** IPFS hash (CID or ipfs:// URI) of the full announcement body. */
  content_hash: string;
}

export interface InvoiceAnnouncementsResponse {
  announcements: InvoiceAnnouncement[];
  next_cursor?: string | null;
  has_more: boolean;
}

export async function fetchInvoiceAnnouncements(
  invoiceId: string,
  cursor?: string,
  limit = 5,
): Promise<InvoiceAnnouncementsResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  const res = await fetch(
    `${API_BASE}/invoices/${encodeURIComponent(invoiceId)}/announcements?${params}`,
  );
  if (!res.ok) throw new Error("Failed to fetch announcements");
  return res.json();
}
