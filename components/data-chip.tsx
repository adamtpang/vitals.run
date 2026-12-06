import { Chip } from "@/components/chip";
import { REAL_DATA_CHIP } from "@/lib/fixtures";
import { clockLabel } from "@/lib/format";
import type { Profile } from "@/lib/profile";

/** Says where the numbers on this screen came from. One place, so every screen agrees. */
export function DataChip({ profile }: { profile: Profile }) {
  const live = profile.source === "live" && profile.syncedAt;
  return (
    <span data-source={profile.source}>
      <Chip tone="teal">{live ? `Live from ${profile.device}, synced ${clockLabel(profile.syncedAt as string)}` : REAL_DATA_CHIP}</Chip>
    </span>
  );
}
