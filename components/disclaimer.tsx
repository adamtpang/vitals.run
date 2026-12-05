// The footer every screen carries, in the spec's exact words (section 2).
export function Disclaimer() {
  return (
    <footer className="border-t border-line px-5 py-6 text-center text-xs leading-relaxed text-muted">
      <p className="mx-auto max-w-2xl">
        Wellness strain index based on published population studies. Not a medical device. Not a validated risk
        score. Not a diagnosis. See a clinician for symptoms.
      </p>
    </footer>
  );
}
