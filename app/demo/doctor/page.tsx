import type { Metadata } from "next";
import { DoctorView } from "@/components/doctor-view";
import { getProfile } from "@/lib/profile-source";

export const metadata: Metadata = { title: "Take this to your doctor, demo | Vitals" };

export default async function DemoDoctor() {
  return <DoctorView profile={await getProfile()} base="/demo" demo />;
}
