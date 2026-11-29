import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "@/lib/icons";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found - Cascade",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <FileText className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This address doesn&apos;t match any page in Cascade. Your boards and tasks are still
        saved in this browser.
      </p>
      <Button asChild>
        <Link href="/">Back to your board</Link>
      </Button>
    </main>
  );
}
