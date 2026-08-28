import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: "Contact vitals.run",
  description:
    "The public contact path for corrections, source questions, and technical issues concerning Adam Pang's vitals.run protocol.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">
        Contact
      </p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        Corrections and source questions belong in the open.
      </h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Vitals.run uses its public GitHub repository for factual corrections, source questions,
        accessibility problems, privacy concerns, and technical defects. An issue creates a
        reviewable record tied to the exact page or claim and is the project&apos;s supported contact
        path.
      </p>

      <a
        href="https://github.com/adamtpang/vitals.run/issues/new"
        className="primary-cta"
        rel="noopener noreferrer"
      >
        Contact vitals.run on GitHub
      </a>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">What to include</h2>
      <p className="text-muted-foreground">
        Name the affected page, quote the specific sentence when relevant, and link the strongest
        source available. Do not include medical records, account credentials, private health
        information, or anything you do not want posted publicly. GitHub issues are public by
        default and are governed by GitHub&apos;s own privacy terms.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">What this channel is not</h2>
      <p className="text-muted-foreground">
        The contact path does not provide personal health recommendations, medical diagnosis,
        treatment, crisis response, or emergency support. For urgent health concerns, contact the
        appropriate local emergency service or a qualified health professional rather than this
        project.
      </p>

      <p className="mt-8">
        <Link href="/privacy" className="cta">
          Read the privacy disclosure &rarr;
        </Link>
      </p>
      <SiteFooter label="public project contact" />
    </>
  );
}
