import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";

export const metadata: Metadata = { title: "Coach | Vitals", robots: { index: false, follow: false } };

export default function ParticipantCoach({ params }: PageProps<"/p/[token]/coach">) {
  return (
    <Suspense fallback={<main className="px-5 pt-20 text-center text-muted">Loading your coach</main>}>
      <Participant params={params} view="coach" />
    </Suspense>
  );
}
