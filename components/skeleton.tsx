// Loading placeholders shaped like the screens they stand in for, so nothing jumps when the data lands.

const bar = (extra: string) => <span className={`skeleton block rounded-full ${extra}`} />;

export function ScreenSkeleton({ label, view = "home" }: { label: string; view?: "home" | "experiment" | "coach" }) {
  return (
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10" role="status" aria-label={label} aria-busy="true" data-skeleton>
      <span className="sr-only">{label}</span>
      <div className="flex items-center justify-between" aria-hidden>
        {bar("h-4 w-32")}
        {bar("h-6 w-24")}
      </div>
      <div className="mt-10 flex flex-col gap-3" aria-hidden>
        {bar("h-10 w-3/4 xl:w-1/2")}
        {bar("h-4 w-2/3 xl:w-1/3")}
      </div>

      {view === "home" && (
        <div className="mt-10 grid gap-4 xl:grid-cols-[1.4fr_1fr]" aria-hidden>
          <div className="flex flex-col gap-4">
            <span className="skeleton block h-64 rounded-3xl" />
            <span className="skeleton block h-28 rounded-3xl" />
            <span className="skeleton block h-28 rounded-3xl" />
          </div>
          <span className="skeleton block h-80 rounded-3xl" />
        </div>
      )}

      {view === "experiment" && (
        <div className="mt-10" aria-hidden>
          <div className="grid grid-cols-3 gap-2 xl:hidden">
            {[0, 1, 2].map((i) => (
              <span key={i} className="skeleton block h-14 rounded-2xl" />
            ))}
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`skeleton h-96 rounded-3xl ${i === 0 ? "block" : "hidden xl:block"}`} />
            ))}
          </div>
          <span className="skeleton mt-10 block h-72 rounded-3xl" />
        </div>
      )}

      {view === "coach" && (
        <div className="mt-10 grid gap-6 xl:grid-cols-[1fr_1.15fr]" aria-hidden>
          <span className="skeleton block h-72 rounded-3xl" />
          <div className="flex flex-col gap-4">
            <span className="skeleton block h-20 w-4/5 rounded-3xl" />
            <span className="skeleton ml-auto block h-12 w-3/5 rounded-3xl" />
            <span className="skeleton block h-28 w-4/5 rounded-3xl" />
          </div>
        </div>
      )}
    </main>
  );
}
