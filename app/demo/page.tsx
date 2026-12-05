import type { Metadata } from "next";
import { ScoreHome } from "@/components/score-home";
import { getProfile } from "@/lib/profile-source";

export const metadata: Metadata = { title: "Demo heart score | Vitals" };

export default async function DemoHome() {
  return <ScoreHome profile={await getProfile()} base="/demo" demo />;
}
