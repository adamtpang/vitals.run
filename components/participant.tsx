import Link from "next/link";
import { CoachView } from "@/components/coach-view";
import { ExperimentView } from "@/components/experiment-view";
import { ScoreHome } from "@/components/score-home";
import { getFixtureProfile } from "@/lib/profile";
import { isParticipantToken } from "@/lib/tokens";

function NotActive() {
  return (
    <main className="mx-auto max-w-xl px-5 pt-20 pb-16">
      <h1 className="text-3xl font-semibold tracking-tight">That link is not active</h1>
      <p className="mt-3 text-muted">Check the link you were sent, or look at the demo profile instead.</p>
      <Link
        href="/demo"
        className="mt-8 inline-block rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
      >
        See the demo profile
      </Link>
    </main>
  );
}

// Resolves the token inside a Suspense boundary. Live band data is not wired yet,
// so an active link shows the sample profile, labeled as sample data.
export async function Participant({ params, view }: { params: Promise<{ token: string }>; view: "home" | "experiment" | "coach" }) {
  const { token } = await params;
  if (!isParticipantToken(token)) return <NotActive />;
  const profile = getFixtureProfile();
  const base = `/p/${token}`;
  if (view === "coach") return <CoachView profile={profile} base={base} demo={false} />;
  return view === "home" ? (
    <ScoreHome profile={profile} base={base} demo={false} />
  ) : (
    <ExperimentView profile={profile} base={base} token={token} demo={false} />
  );
}
