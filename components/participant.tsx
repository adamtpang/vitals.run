import Link from "next/link";
import { Link2Off } from "lucide-react";
import { CoachView } from "@/components/coach-view";
import { DoctorView } from "@/components/doctor-view";
import { ExperimentView } from "@/components/experiment-view";
import { ScoreHome } from "@/components/score-home";
import { getProfile } from "@/lib/profile-source";
import { isParticipantToken } from "@/lib/tokens";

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

// Resolves the token inside a Suspense boundary. Live mode reads one band (SENSORBIO_USER_ID),
// so every active link shows that band's profile, labeled with its source.
export async function Participant({ params, view }: { params: Promise<{ token: string }>; view: "home" | "experiment" | "coach" | "doctor" }) {
  const { token } = await params;
  if (!isParticipantToken(token)) return <NotActive />;
  const profile = await getProfile();
  const base = `/p/${token}`;
  if (view === "coach") return <CoachView profile={profile} base={base} demo={false} />;
  if (view === "doctor") return <DoctorView profile={profile} base={base} demo={false} />;
  return view === "home" ? (
    <ScoreHome profile={profile} base={base} demo={false} />
  ) : (
    <ExperimentView profile={profile} base={base} token={token} demo={false} />
  );
}
