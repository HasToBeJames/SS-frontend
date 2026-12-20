import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RouteLoading } from "@/components/common/RouteLoading";
import { SectionError } from "@/components/common/SectionError";
import InvoiceNotFound from "@/app/invoices/[id]/not-found";

const mock = vi.hoisted(() => ({ consent: vi.fn(() => true), report: vi.fn() }));
vi.mock("@/lib/monitoring/sentry", () => ({
  hasErrorReportingConsent: mock.consent,
  Sentry: { captureException: mock.report },
}));

describe("route fallbacks", () => {
  it("announces loading without exposing the decorative skeletons", () => {
    render(<RouteLoading section="invoice" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("Loading invoice");
  });

  it("reports a failure and lets the user retry", () => {
    const reset = vi.fn();
    const error = new Error("service temporarily unavailable");
    render(<SectionError section="dashboard" error={error} reset={reset} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load dashboard");
    expect(mock.report).toHaveBeenCalledWith(error, { tags: { section: "dashboard" } });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it("provides a recovery link for an unknown invoice", () => {
    render(<InvoiceNotFound />);
    expect(screen.getByRole("heading", { name: "Invoice not found" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Back to marketplace" })).toHaveAttribute("href", "/marketplace");
  });
});
