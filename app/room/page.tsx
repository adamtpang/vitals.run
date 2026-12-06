import type { Metadata } from "next";
import { RoomScreen } from "@/components/room-screen";
import { getProfile } from "@/lib/profile-source";
import { roomFor } from "@/lib/room-source";
import { PRESENTER_KEY } from "@/lib/tokens";

export const metadata: Metadata = { title: "Other bands | Vitals" };

export default async function Room() {
  const profile = await getProfile();
  return <RoomScreen room={await roomFor(profile, PRESENTER_KEY)} base="/demo" />;
}
