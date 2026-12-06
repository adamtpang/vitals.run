// The profile the app screens render. Cached for about a minute, so a live read is not repeated per visitor.
// In fixture mode this resolves at build time and the screens stay static.

import { cacheLife } from "next/cache";
import { resolveParticipantProfile, resolveProfile, type Profile } from "./profile";

export async function getProfile(): Promise<Profile> {
  "use cache";
  cacheLife("minutes");
  return resolveProfile({
    VITALS_DATA_SOURCE: process.env.VITALS_DATA_SOURCE,
    VITALS_WEARABLE: process.env.VITALS_WEARABLE,
    SENSORBIO_API_KEY: process.env.SENSORBIO_API_KEY,
    SENSORBIO_USER_ID: process.env.SENSORBIO_USER_ID,
    SENSORBIO_BASE_URL: process.env.SENSORBIO_BASE_URL,
  });
}

/** A paired participant's own profile. The user id comes from the link's token row and is never sent to the browser. */
export async function getParticipantProfile(userId: string): Promise<Profile | null> {
  "use cache";
  cacheLife("minutes");
  return resolveParticipantProfile(
    {
      VITALS_DATA_SOURCE: process.env.VITALS_DATA_SOURCE,
      VITALS_WEARABLE: process.env.VITALS_WEARABLE,
      SENSORBIO_API_KEY: process.env.SENSORBIO_API_KEY,
      SENSORBIO_BASE_URL: process.env.SENSORBIO_BASE_URL,
    },
    userId,
  );
}
