import Link from "next/link";
import { ArrowUpRight, Stethoscope } from "lucide-react";
import { Chip } from "@/components/chip";
import { PrintButton } from "@/components/print-button";
import { ShareButton } from "@/components/share-button";
import { TabBar } from "@/components/tab-bar";
import { citation, shortRef } from "@/lib/citations";
import { EFFECT_NOTE, EFFECT_NOT_READY } from "@/lib/effect-size";
import { DataChip } from "@/components/data-chip";
import { effectRows } from "@/lib/experiment-effects";
import { waitingLine } from "@/lib/format";
import { dayLabel, shortWeekday } from "@/lib/format";
import type { Profile } from "@/lib/profile";
import { METRICS } from "@/lib/score";

export const PREVENT_URL = "https://professional.heart.org/en/guidelines-and-statements/prevent-calculator";
export const NOT_MEASURED = "Vitals does not measure blood pressure or cholesterol.";

const QUESTIONS = [
  "Is it worth checking my blood pressure and cholesterol, if I have not had them checked lately?",
  "Would a PREVENT estimate be useful for someone like me?",
  "Is there anything in my history that changes how I should read a wearable trend like this?",
];

// Spec step 8d. Reached from the proof screen: a one-page summary to show a clinician.
// It reports what the band saw and what Vitals cannot see. It makes no diagnosis.
export function DoctorView({ profile, base, demo }: { profile: Profile; base: string; demo: boolean }) {
  const { score, date } = profile.morning;
  const top = score.levers[0];
  const source = citation(METRICS[top.metric].citationId);
  const nights = profile.days.filter((d) => d.rhr !== undefined || d.hrv !== undefined);
  const scoredDays = profile.days.filter((d) => d.score);
  const effects = effectRows(scoredDays, profile);
  const waiting = waitingLine(profile.pendingDays);

  return (
    <>
      <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-5xl xl:px-10">
        <header className="flex flex-wrap items-center gap-2 print:hidden">
          <Link href={`${base}/experiment`} className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
            Back to the proof
          </Link>
          {demo && <Chip tone="amber">Demo profile</Chip>}
          <DataChip profile={profile} />
        </header>

        <p className="mt-8 flex items-center gap-2 text-sm font-semibold tracking-wide text-teal uppercase">
          <Stethoscope className="size-4" aria-hidden />
          For your next appointment
        </p>
        <h1 className="display mt-3 text-4xl xl:text-6xl">Take this to your doctor</h1>
        <p className="mt-3 text-lg text-muted">
          One page of what your band saw, and what it cannot see. A wellness summary, not a diagnosis.
        </p>

        <section className="surface mt-8 rounded-3xl p-5 xl:p-8" aria-labelledby="summary-title" data-doctor="summary">
          <h2 id="summary-title" className="text-sm font-medium text-muted">
            The trend
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-raised p-4">
              <dt className="text-sm text-muted">Heart Strain, {dayLabel(date)}</dt>
              <dd className="num mt-2 text-4xl font-semibold tracking-tight">{score.heartStrain}</dd>
              <dd className="mt-1 text-xs text-muted">A 0 to 100 wellness index against your own recent normal.</dd>
            </div>
            <div className="rounded-2xl border border-line bg-raised p-4">
              <dt className="text-sm text-muted">Top lever</dt>
              <dd className="mt-2 text-2xl font-semibold tracking-tight">{METRICS[top.metric].label}</dd>
              <dd className="mt-2">
                <a href={source.href} target="_blank" rel="noreferrer" title={source.caveat}>
                  <Chip>{shortRef(source)}</Chip>
                </a>
              </dd>
            </div>
            <div className="rounded-2xl border border-line bg-raised p-4">
              <dt className="flex flex-wrap items-center gap-2 text-sm text-muted">
                48-hour experiment
              </dt>
              {effects.length === 0 ? (
                <dd className="mt-2 text-sm text-muted">
                  {waiting ? `${waiting}. ` : ""}
                  {EFFECT_NOT_READY}
                </dd>
              ) : (
                <>
                  {effects.map((row) => (
                    <dd key={row.title} className="mt-2 flex items-baseline justify-between gap-2 text-sm">
                      <span className="text-muted">{row.title}</span>
                      <span className="num font-semibold">
                        {row.change}, {row.effect.label}
                      </span>
                    </dd>
                  ))}
                  <dd className="mt-2 text-xs text-muted">{EFFECT_NOTE}</dd>
                </>
              )}
            </div>
          </dl>

          <h3 className="mt-8 text-sm font-medium text-muted">Recent nights from the band</h3>
          <p className="mt-1 text-xs text-muted">Resting heart rate in bpm, HRV as RMSSD in ms, breathing in breaths per minute.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="num w-full text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">Night</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Resting HR</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">HRV</th>
                  <th scope="col" className="py-2 text-right font-medium">Breathing</th>
                </tr>
              </thead>
              <tbody>
                {nights.map((night) => (
                  <tr key={night.date} className={`border-t border-line ${night.date === date ? "text-rose" : ""}`}>
                    <th scope="row" className="py-2.5 pr-3 font-medium whitespace-nowrap">
                      {shortWeekday(night.date)}, {dayLabel(night.date)}
                    </th>
                    <td className="py-2.5 pr-3 text-right">{night.rhr ?? "-"}</td>
                    <td className="py-2.5 pr-3 text-right">{night.hrv ?? "-"}</td>
                    <td className="py-2.5 text-right">{night.resp ?? "-"}</td>
                  </tr>
                ))}
                <tr className="border-t border-line text-muted">
                  <th scope="row" className="py-2.5 pr-3 font-medium whitespace-nowrap">Baseline</th>
                  <td className="py-2.5 pr-3 text-right">{profile.baselineDisplay.rhr ?? "-"}</td>
                  <td className="py-2.5 pr-3 text-right">{profile.baselineDisplay.hrv ?? "-"}</td>
                  <td className="py-2.5 text-right">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-amber/40 bg-card p-5 xl:p-8" aria-labelledby="limits-title" data-doctor="limits">
          <h2 id="limits-title" className="text-xl font-semibold tracking-tight">
            What this cannot tell you
          </h2>
          <p className="mt-3 text-lg leading-relaxed">{NOT_MEASURED}</p>
          <p className="mt-3 leading-relaxed text-muted">
            Clinical risk calculators need both, along with your age, history and a few lab values. The American Heart
            Association publishes one, the AHA PREVENT calculator. A clinician can run it with you. Vitals cannot, and a
            Heart Strain number is not a substitute for it.
          </p>
          <a
            href={PREVENT_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 py-3 font-semibold hover:border-ink print:hidden"
          >
            Open the AHA PREVENT calculator
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <p className="mt-3 hidden text-sm text-muted print:block">{PREVENT_URL}</p>
        </section>

        <section className="surface mt-6 rounded-3xl p-5 xl:p-8" aria-labelledby="ask-title">
          <h2 id="ask-title" className="text-xl font-semibold tracking-tight">
            Three things worth asking
          </h2>
          <ol className="mt-4 flex flex-col gap-3">
            {QUESTIONS.map((question, i) => (
              <li key={question} className="flex gap-3 leading-relaxed">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-raised text-sm text-muted">{i + 1}</span>
                {question}
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-8 flex flex-wrap gap-3 print:hidden">
          <PrintButton />
          <ShareButton title="My Vitals summary" />
          <Link href={`${base}/experiment`} className="inline-flex min-h-12 items-center rounded-full border border-line px-6 py-3 font-semibold hover:border-ink">
            Back to the experiment
          </Link>
        </div>
        <p className="mt-6 text-sm text-muted">
          If you have chest pain, fainting, or severe shortness of breath, call emergency care now. Do not wait for an
          appointment.
        </p>
      </main>
      <TabBar base={base} active="experiment" />
    </>
  );
}
