import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: "About Adam and vitals.run",
  description:
    "Who operates vitals.run, what the free public health protocol contains, and where its evidence and medical limits are drawn.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">
        About
      </p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        A personal protocol, published with its limits.
      </h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Vitals.run is operated by Adam Pang as an independent public record of the health routines
        he is testing in his own life. The project makes sleep timing, food timing, training, and
        mental practices inspectable instead of presenting a polished result without the inputs.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">What the site offers</h2>
      <p className="text-muted-foreground">
        Vitals.run offers free access to the full public protocol and its evidence grades. There is
        no paid plan, advertising program, supplement line, coaching package, or medical service.
        Readers can use the pages as examples for organizing questions and tracking routines, but
        the site does not prescribe a protocol for another person.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">How claims are handled</h2>
      <p className="text-muted-foreground">
        Every health claim is separated into established, associated, mechanistic, or marketing
        evidence. Those labels describe the kind of support behind a claim, not a promise that an
        intervention is appropriate or effective for a particular reader. Uncertainty stays
        visible so the protocol can change when better evidence or personal data warrants it.
      </p>

      <h2 className="mb-3 mt-10 text-lg font-semibold tracking-tight">Medical boundary</h2>
      <p className="text-muted-foreground">
        Vitals.run provides general information and Adam&apos;s personal experience. It does not provide
        medical advice, diagnosis, treatment, emergency support, or a clinician-patient
        relationship. A qualified health professional should evaluate decisions that depend on an
        individual&apos;s symptoms, medications, history, or risk.
      </p>

      <p className="mt-8">
        <Link href="/sleep" className="cta">
          Start with the sleep protocol &rarr;
        </Link>
      </p>
      <SiteFooter label="operated by Adam Pang" />
    </>
  );
}
