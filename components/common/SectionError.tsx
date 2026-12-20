"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sentry, hasErrorReportingConsent } from "@/lib/monitoring/sentry";

type Props = { section: string; error: Error & { digest?: string }; reset: () => void };

export function SectionError({ section, error, reset }: Props) {
  useEffect(() => {
    if (hasErrorReportingConsent()) Sentry.captureException(error, { tags: { section } });
  }, [error, section]);

  return (
    <section className="container mx-auto space-y-3 px-4 py-10 text-center" role="alert">
      <h1 className="text-xl font-semibold">Could not load {section}</h1>
      <p className="text-muted-foreground">You can retry without leaving this section.</p>
      <Button type="button" variant="outline" onClick={reset}>Try again</Button>
    </section>
  );
}
