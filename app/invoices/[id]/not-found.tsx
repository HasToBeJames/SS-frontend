import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function InvoiceNotFound() {
  return (
    <main className="container mx-auto space-y-4 px-4 py-10 text-center">
      <h1 className="text-xl font-semibold">Invoice not found</h1>
      <p className="text-muted-foreground">This invoice may have been removed, or the link may be incorrect.</p>
      <Button asChild><Link href="/marketplace">Back to marketplace</Link></Button>
    </main>
  );
}
