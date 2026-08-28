import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: "Privacy at vitals.run",
  description:
    "What vitals.run collects, what its hosting provider receives, how the private log works, and which third-party links have separate policies.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">
        Privacy
      </p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        The public protocol does not need your health data.
      </h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Vitals.run can be read without an account. The public protocol pages do not intentionally
        run advertising, behavioral analytics, tracking pixels, or third-party marketing scripts,
        and the initial page response does not set a cookie. The site does not sell visitor data.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">Hosting records</h2>
      <p className="text-muted-foreground">
        Vitals.run is hosted by Vercel. Like other web hosts, Vercel may process ordinary request
        information needed to deliver and protect the site, such as an IP address, user agent,
        requested URL, timestamp, and network or error logs. Vercel handles that information under
        its own published privacy and security terms.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">Private protocol log</h2>
      <p className="text-muted-foreground">
        The log records Adam&apos;s dates, routine timing, adherence checks, mood ratings, and optional
        notes in a Neon-hosted database. Log reads and writes require an operator access token;
        public visitors are not asked to submit health information. The access token is held only
        in the open browser tab while the private log is in use and is sent to the same-origin log
        API for authorization.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">External links and contact</h2>
      <p className="text-muted-foreground">
        Links to GitHub and research sources leave vitals.run, and those services apply their own
        privacy policies. The project&apos;s contact route is a public GitHub issue, so visitors should
        never post private health information there. A privacy concern can be raised through that
        route without using the private log.
      </p>

      <p className="mt-8">
        <Link href="/contact" className="cta">
          Contact the project &rarr;
        </Link>
      </p>
      <SiteFooter label="plain-language privacy disclosure" />
    </>
  );
}
