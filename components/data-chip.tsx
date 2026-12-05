import { Chip } from "@/components/chip";
import { REAL_DATA_CHIP } from "@/lib/fixtures";
import type { Profile } from "@/lib/profile";

/** Says where the numbers on this screen came from. One place, so every screen agrees. */
export function DataChip({ profile }: { profile: Profile }) {
  return <Chip tone="teal">{profile.source === "fixture" ? REAL_DATA_CHIP : ""}</Chip>;
}
