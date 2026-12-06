import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";
import { ScreenSkeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "The room | Vitals", robots: { index: false, follow: false } };

export default function ParticipantRoom({ params }: PageProps<"/p/[token]/room">) {
  return (
    <Suspense fallback={<ScreenSkeleton label="Loading the room" />}>
      <Participant params={params} view="room" />
    </Suspense>
  );
}
