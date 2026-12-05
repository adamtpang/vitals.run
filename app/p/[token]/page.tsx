import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";

export const metadata: Metadata = { title: "Your heart score | Vitals", robots: { index: false, follow: false } };

export default function ParticipantHome({ params }: PageProps<"/p/[token]">) {
  return (
    <Suspense fallback={<main className="px-5 pt-20 text-center text-muted">Loading your levers</main>}>
      <Participant params={params} view="home" />
    </Suspense>
  );
}
