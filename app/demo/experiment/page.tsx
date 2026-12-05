import type { Metadata } from "next";
import { ExperimentView } from "@/components/experiment-view";
import { getProfile } from "@/lib/profile-source";
import { DEMO_TOKEN } from "@/lib/tokens";

export const metadata: Metadata = { title: "48-hour experiment, demo | Vitals" };

export default async function DemoExperiment() {
  return <ExperimentView profile={await getProfile()} base="/demo" token={DEMO_TOKEN} demo />;
}
