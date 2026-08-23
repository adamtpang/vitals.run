export type GradeLevel = "established" | "associated" | "mechanistic" | "marketing";

const LABELS: Record<GradeLevel, string> = {
  established: "Established",
  associated: "Associated",
  mechanistic: "Mechanistic",
  marketing: "Marketing",
};

const MEANINGS: Record<GradeLevel, string> = {
  established: "Real human causal evidence. Would survive a hostile expert.",
  associated: "Human correlation, or modest trial effects. Causation not shown.",
  mechanistic: "Plausible biology, or animal and lab data only. No human outcome.",
  marketing: "Sold hard, not studied. On this site only to say so.",
};

export function Grade({ level }: { level: GradeLevel }) {
  return (
    <span className={`grade grade-${level}`} title={MEANINGS[level]}>
      {LABELS[level]}
    </span>
  );
}

export function GradeLegend() {
  const levels: GradeLevel[] = ["established", "associated", "mechanistic", "marketing"];
  return (
    <div className="my-8 border border-border bg-card p-5">
      <p className="mb-3 font-mono text-[0.72rem] uppercase tracking-wide text-muted-foreground">
        How every claim here is graded
      </p>
      <ul className="space-y-2">
        {levels.map((l) => (
          <li key={l} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
            <span className="shrink-0">
              <Grade level={l} />
            </span>
            <span className="text-[0.9rem] text-muted-foreground">{MEANINGS[l]}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9rem] text-muted-foreground">
        Most health writing flattens these four into one confident voice. Separating them is
        the whole point. A protocol can be worth running on Mechanistic evidence, it just
        should not be sold to you as Established.
      </p>
    </div>
  );
}
