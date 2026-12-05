import type { Metadata } from "next";
import { CoachView } from "@/components/coach-view";
import { getProfile } from "@/lib/profile-source";

export const metadata: Metadata = { title: "Coach, demo | Vitals" };

export default async function DemoCoach() {
  return <CoachView profile={await getProfile()} base="/demo" demo />;
}
