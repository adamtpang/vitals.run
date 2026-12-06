import Link from "next/link";

// The footer every screen carries. The disclaimer is in the spec's exact words (section 2).
export function Disclaimer() {
  const link = "inline-flex min-h-11 items-center px-2 hover:text-ink";
  return (
    <footer data-section="footer" className="border-t border-line px-5 pt-4 pb-6 text-center text-xs leading-relaxed text-muted">
      <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-4">
        <a href="https://github.com/adamtpang/vitals.run" target="_blank" rel="noreferrer" className={link}>
          GitHub
        </a>
        <Link href="/why" className={link}>
          Why
        </Link>
        <Link href="/#how" className={link}>
          How it works
        </Link>
        <Link href="/hackathon" className={link}>
          Hackathon
        </Link>
      </nav>
      <p className="mx-auto mt-2 max-w-2xl">
        Wellness strain index based on published population studies. Not a medical device. Not a validated risk
        score. Not a diagnosis. See a clinician for symptoms.
      </p>
    </footer>
  );
}
