import type { Metadata } from "next";
import { Suspense } from "react";
import { Participant } from "@/components/participant";
import { ScreenSkeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "Take this to your doctor | Vitals", robots: { index: false, follow: false } };

export default function ParticipantDoctor({ params }: PageProps<"/p/[token]/doctor">) {
  return (
    <Suspense fallback={<ScreenSkeleton label="Loading your summary" view="coach" />}>
      <Participant params={params} view="doctor" />
    </Suspense>
  );
}
