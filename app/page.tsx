import Link from "next/link";

const POINTS = [
  {
    title: "Your own baseline",
    body: "Each night is compared with your recent normal, not with a population average.",
  },
  {
    title: "Every lever cites a study",
    body: "Each number on screen links to the published paper it came from.",
  },
  {
    title: "Wellness only",
    body: "Vitals shows overnight strain and what to try next. It does not diagnose anything.",
  },
];

export default function Landing() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col px-5 pt-16 pb-16 sm:pt-24 xl:max-w-5xl">
      <p className="text-sm font-medium tracking-wide text-rose uppercase">Hack the Waveform</p>
      <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight sm:text-6xl xl:text-7xl">
        Heart disease is silent until it isn&apos;t.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
        Your band already measures the signals large studies tie to heart health. Vitals ranks the few changes that
        matter for you.
      </p>
      <div className="mt-10 flex flex-col items-start gap-4">
        <Link
          href="/demo"
          className="rounded-full bg-rose px-7 py-4 text-lg font-semibold text-bg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose"
        >
          See your heart score
        </Link>
        <Link href="/link" className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:text-ink">
          I have a participant link
        </Link>
      </div>
      <ul className="mt-20 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
        {POINTS.map((point) => (
          <li key={point.title}>
            <h2 className="text-sm font-semibold">{point.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
