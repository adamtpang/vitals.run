import type { Metadata } from "next";
import { DoctorView } from "@/components/doctor-view";
import { getFixtureProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Take this to your doctor, demo | Vitals" };

export default function DemoDoctor() {
  return <DoctorView profile={getFixtureProfile()} base="/demo" demo />;
}
