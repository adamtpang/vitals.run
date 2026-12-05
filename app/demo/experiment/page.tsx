import type { Metadata } from "next";
import { ExperimentView } from "@/components/experiment-view";
import { getFixtureProfile } from "@/lib/profile";
import { DEMO_TOKEN } from "@/lib/tokens";

export const metadata: Metadata = { title: "48-hour experiment, demo | Vitals" };

export default function DemoExperiment() {
  return <ExperimentView profile={getFixtureProfile()} base="/demo" token={DEMO_TOKEN} demo />;
}
