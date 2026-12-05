import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";
import { ScreenSkeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "Coach | Vitals", robots: { index: false, follow: false } };

export default function ParticipantCoach({ params }: PageProps<"/p/[token]/coach">) {
  return (
    <Suspense fallback={<ScreenSkeleton label="Loading your coach" view="coach" />}>
      <Participant params={params} view="coach" />
    </Suspense>
  );
}
