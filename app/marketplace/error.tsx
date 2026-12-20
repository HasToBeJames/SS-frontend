"use client";

import { SectionError } from "@/components/common/SectionError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError section="marketplace" error={error} reset={reset} />;
}
