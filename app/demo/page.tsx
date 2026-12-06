import type { Metadata } from "next";
import { ScoreHome } from "@/components/score-home";
import { getProfile } from "@/lib/profile-source";
import { roomFor } from "@/lib/room-source";
import { PRESENTER_KEY } from "@/lib/tokens";

export const metadata: Metadata = { title: "Your number, demo | Vitals" };

export default async function Demo() {
  const profile = await getProfile();
  return <ScoreHome profile={profile} base="/demo" demo room={await roomFor(profile, PRESENTER_KEY)} />;
}
