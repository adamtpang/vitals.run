import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";

export const metadata: Metadata = { title: "48-hour experiment | Vitals", robots: { index: false, follow: false } };

export default function ParticipantExperiment({ params }: PageProps<"/p/[token]/experiment">) {
  return (
    <Suspense fallback={<main className="px-5 pt-20 text-center text-muted">Loading your experiment</main>}>
      <Participant params={params} view="experiment" />
    </Suspense>
  );
}
