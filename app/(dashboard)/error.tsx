"use client";

import { SectionError } from "@/components/common/SectionError";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <SectionError section="dashboard" error={error} reset={reset} />;
}
