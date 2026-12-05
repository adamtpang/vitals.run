import type { Metadata } from "next";
import { CoachView } from "@/components/coach-view";
import { getFixtureProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Coach, demo | Vitals" };

export default function DemoCoach() {
  return <CoachView profile={getFixtureProfile()} base="/demo" demo />;
}
