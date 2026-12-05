import type { Metadata } from "next";
import Link from "next/link";
import { LinkForm } from "@/components/link-form";

export const metadata: Metadata = { title: "Open your participant link | Vitals" };

export default function LinkPage() {
  return (
    <main className="mx-auto max-w-xl px-5 pt-16 pb-16">
      <Link href="/" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
        Vitals
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">I have a participant link</h1>
      <p className="mt-3 text-muted">Your link opens your own band&apos;s view. Nobody else can see it.</p>
      <LinkForm />
    </main>
  );
}
