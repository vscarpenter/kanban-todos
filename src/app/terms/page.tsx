import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, FileText } from "@/lib/icons";

export const metadata: Metadata = {
  title: "Terms of Service - Cascade",
  description:
    "The terms for using Cascade, a free, open-source kanban app that keeps every task in your own browser.",
};

const LAST_UPDATED = "November 29, 2026";
const REPOSITORY_URL = "https://github.com/vscarpenter/kanban-todos";

interface TermsSectionProps {
  title: string;
  children: React.ReactNode;
}

function TermsSection({ title, children }: TermsSectionProps) {
  return (
    <Card>
      <CardContent className="space-y-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="space-y-3 text-sm text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4 gap-2">
              <ChevronLeft className="h-4 w-4" />
              Back to App
            </Button>
          </Link>

          <div className="mb-4 flex items-center gap-3">
            <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <h1 className="text-3xl font-semibold">Terms of Service</h1>
          </div>

          <p className="text-lg text-muted-foreground">
            These terms cover your use of Cascade at cascade.vinny.dev. They&apos;re short because
            Cascade never sees your data.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
        </header>

        <main id="main-content" className="space-y-6">
          <TermsSection title="Using Cascade">
            <p>
              Cascade is free. You don&apos;t need an account, and there&apos;s nothing to sign up
              for. By using the app, you agree to these terms. If you don&apos;t agree, please
              don&apos;t use it.
            </p>
          </TermsSection>

          <TermsSection title="Your data stays in your browser">
            <p>
              Your boards, tasks, and settings live in your browser&apos;s IndexedDB storage on your
              device. We never receive a copy, so we can&apos;t restore anything you lose.
            </p>
            <p>
              Clearing your browser data, browsing in a private window, or choosing Reset
              Application in Settings deletes it. If your tasks matter to you, use Export Data
              regularly and keep the file somewhere safe.
            </p>
          </TermsSection>

          <TermsSection title="Acceptable use">
            <p>
              Don&apos;t use Cascade to break the law, and don&apos;t try to disrupt the site or the
              people using it. You&apos;re responsible for what you put in an export file or share
              from a task.
            </p>
          </TermsSection>

          <TermsSection title="Open source license">
            <p>
              Cascade&apos;s source code is on{" "}
              <a href={REPOSITORY_URL} className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                GitHub
              </a>{" "}
              under the MIT License. That license governs the code. These terms govern your use of
              the hosted site.
            </p>
          </TermsSection>

          <TermsSection title="No warranty">
            <p>
              Cascade is provided &quot;as is,&quot; without warranties of any kind, express or
              implied. To the fullest extent the law allows, we aren&apos;t liable for lost data,
              lost work, or any other damages from using the app or being unable to use it.
            </p>
          </TermsSection>

          <TermsSection title="Changes to these terms">
            <p>
              We may update these terms as Cascade changes. The date at the top of this page shows
              the latest revision. If you keep using Cascade after an update, you accept the new
              terms.
            </p>
          </TermsSection>

          <TermsSection title="Questions">
            <p>
              Open an issue on{" "}
              <a href={`${REPOSITORY_URL}/issues`} className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                GitHub
              </a>{" "}
              if you have a question about these terms. To learn how Cascade handles your data,
              read the{" "}
              <Link href="/privacy/" className="underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </p>
          </TermsSection>
        </main>
      </div>
    </div>
  );
}
