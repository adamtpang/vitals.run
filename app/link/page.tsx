import type { Metadata } from "next";
import Link from "next/link";
import { BandReturn } from "@/components/band-door";
import { LinkForm } from "@/components/link-form";

export const metadata: Metadata = { title: "Open your band | Vitals" };

export default function LinkPage() {
  return (
    <main className="mx-auto max-w-xl px-5 pt-16 pb-16">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
        Vitals
      </Link>
      <h1 className="display mt-6 text-4xl font-semibold tracking-tight">Open your band</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted">Paste the private link you were sent. It opens your own numbers, and nobody else can see them.</p>
      <BandReturn />
      <LinkForm />
      <div className="mt-10 border-t border-line pt-6 text-sm leading-relaxed text-muted" data-link-help>
        <p>Wearing a Sensor Bio band at the event and have no link? Ask the Vitals team for yours.</p>
        <Link href="/demo" className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
          See the demo
        </Link>
      </div>
    </main>
  );
}
