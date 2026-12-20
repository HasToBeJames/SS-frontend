import { Skeleton } from "@/components/ui/skeleton";

const rows = ["summary", "details", "activity"];

export function RouteLoading({ section }: { section: string }) {
  return (
    <div className="container mx-auto space-y-6 px-4 py-8" role="status" aria-busy="true">
      <span className="sr-only">Loading {section}</span>
      <div aria-hidden="true" className="space-y-6">
        <Skeleton className="h-8 w-2/3 max-w-72" />
        <div className="grid gap-4 md:grid-cols-3">
          {rows.map((row) => <Skeleton key={row} className="h-28 w-full" />)}
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}
