const STATUS_WORDS = ["configured", "paused", "armed for demo"];

// Read-only description of the platform's own rule. Vitals never creates, edits or fires it. Spec 10.4.
export function SponsorPanel() {
  const raw = process.env.VITALS_ALERT_STATUS ?? "configured";
  const status = STATUS_WORDS.includes(raw) ? raw : "configured";
  return (
    <section className="mt-10 rounded-2xl border border-line p-5 text-sm xl:p-8" aria-label="Sponsor platform alerts">
      <h2 className="text-base font-semibold">The sponsor platform can do this too.</h2>
      <p className="mt-1 text-xs text-muted">Platform rule, shown read-only. The in-app streak uses the Vitals model above.</p>
      <dl className="mt-4 grid gap-x-8 gap-y-2 text-muted sm:grid-cols-[auto_1fr]">
        <dt className="text-ink">Name</dt>
        <dd>Vitals strain streak (demo)</dd>
        <dt className="text-ink">Who</dt>
        <dd>One wearer</dd>
        <dt className="text-ink">Logic, any of</dt>
        <dd>
          Resting HR more than 15% above baseline, nocturnal HRV more than 30% below baseline, sleep under 6.5 hours,
          held 1 hour
        </dd>
        <dt className="text-ink">Delivery</dt>
        <dd>Push and SMS to the phone already registered on the platform</dd>
        <dt className="text-ink">Limits</dt>
        <dd>Daily, lifetime cap 2 per user, quiet hours 22:00 to 07:00</dd>
        <dt className="text-ink">Status</dt>
        <dd>{status}</dd>
      </dl>
      <p className="mt-4 text-xs text-muted">
        Their cap is 2 for the life of the rule, which is why Vitals sends its own alerts.
      </p>
    </section>
  );
}
