import type { Metadata } from "next";
import { ScoreHome } from "@/components/score-home";
import { getFixtureProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Demo heart score | Vitals" };

export default function DemoHome() {
  return <ScoreHome profile={getFixtureProfile()} base="/demo" demo />;
}
