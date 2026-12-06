import Link from "next/link";
import { Link2Off, MoonStar } from "lucide-react";
import { DoctorView } from "@/components/doctor-view";
import { ExperimentView } from "@/components/experiment-view";
import { RoomScreen } from "@/components/room-screen";
import { ScoreHome } from "@/components/score-home";
import { getParticipantProfile, getProfile } from "@/lib/profile-source";
import { roomFor } from "@/lib/room-source";
import { participantKeyFor, PRESENTER_KEY } from "@/lib/tokens";

function NotActive() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 pt-20 pb-16 text-center" data-empty="link">
      <span className="grid size-16 place-items-center rounded-full bg-raised text-muted">
        <Link2Off className="size-7" aria-hidden />
      </span>
      <h1 className="display mt-8 text-4xl">That link is not active</h1>
      <p className="mt-3 text-lg text-muted">Check the link you were sent, or look at the demo profile instead.</p>
      <Link href="/demo" className="cta mt-8 inline-flex min-h-12 items-center rounded-full bg-rose px-6 py-3 font-semibold text-bg">
        See the demo profile
      </Link>
    </main>
  );
}

function NeedsNights() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 pt-20 pb-16 text-center" data-empty="nights">
      <span className="grid size-16 place-items-center rounded-full bg-raised text-muted">
        <MoonStar className="size-7" aria-hidden />
      </span>
      <h1 className="display mt-8 text-4xl">Your score is not ready yet</h1>
      <p className="mt-3 text-lg text-muted">
        Vitals could not read enough nights from your band. It needs four synced nights to learn your own normal. Wear the band to sleep,
        sync it in the Sensor Bio app, and open this link again.
      </p>
      <Link href="/demo" className="cta mt-8 inline-flex min-h-12 items-center rounded-full bg-rose px-6 py-3 font-semibold text-bg">
        See the demo profile
      </Link>
    </main>
  );
}

// Resolves the token inside a Suspense boundary. A link joined to a Sensor Bio user id shows that band's
// own nights and nothing else. The presenter's link shows the presenter series.
export async function Participant({ params, view }: { params: Promise<{ token: string }>; view: "home" | "experiment" | "room" | "doctor" }) {
  const { token } = await params;
  const key = participantKeyFor(token);
  if (!key) return <NotActive />;
  const profile = key === PRESENTER_KEY ? await getProfile() : await getParticipantProfile(key);
  if (!profile) return <NeedsNights />;
  const base = `/p/${token}`;
  if (view === "room") return <RoomScreen room={await roomFor(profile, key)} base={base} />;
  if (view === "doctor") return <DoctorView profile={profile} base={base} demo={false} />;
  return view === "home" ? (
    <ScoreHome profile={profile} base={base} demo={false} room={await roomFor(profile, key)} />
  ) : (
    <ExperimentView profile={profile} base={base} token={token} demo={false} />
  );
}
