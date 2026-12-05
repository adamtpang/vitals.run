import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";
import { ScreenSkeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "Your heart score | Vitals", robots: { index: false, follow: false } };

export default function ParticipantHome({ params }: PageProps<"/p/[token]">) {
  return (
    <Suspense fallback={<ScreenSkeleton label="Loading your levers" view="home" />}>
      <Participant params={params} view="home" />
    </Suspense>
  );
}
