import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";
import { ScreenSkeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "48-hour experiment | Vitals", robots: { index: false, follow: false } };

export default function ParticipantExperiment({ params }: PageProps<"/p/[token]/experiment">) {
  return (
    <Suspense fallback={<ScreenSkeleton label="Loading your experiment" view="experiment" />}>
      <Participant params={params} view="experiment" />
    </Suspense>
  );
}
