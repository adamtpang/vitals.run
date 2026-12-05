import type { Metadata } from "next";
import { CueButton } from "@/components/cue-button";

export const metadata: Metadata = { title: "Cue | Vitals", robots: { index: false, follow: false } };

export default function Cue() {
  return (
    <main className="mx-auto max-w-md px-5 pt-16 pb-16">
      <h1 className="text-2xl font-semibold tracking-tight">Demo cue</h1>
      <p className="mt-2 text-sm text-muted">Sends one strain alert, now, to every phone that turned on alerts from the demo profile.</p>
      <CueButton />
    </main>
  );
}
