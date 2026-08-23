import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolTimeline, ProtocolList } from "@/components/protocol";
import { Grade, type GradeLevel } from "@/components/grade";

export const metadata: Metadata = {
  title: "Mind Protocol - vitals.run",
  description:
    "Does AI therapy actually work, especially for men? Dopamine, flow, and what the research really supports, with every claim graded by how good the evidence actually is.",
};

const aiStats = [
  { label: "Role", value: "Supplement, not replacement" },
  { label: "Best for", value: "Low-barrier entry point" },
  { label: "Biggest risk", value: "Sycophancy" },
  { label: "Escalation", value: "Real human, if acute" },
];

const aiRules: { title: string; note: string; grade: GradeLevel }[] = [
  {
    title: "It works, modestly, not hype.",
    note: "RCTs show real but small effect sizes for CBT-structured chatbots on mild-to-moderate depression and anxiety. Not nothing, not a miracle. The larger fully self-guided trials have not beaten standard self-guided care.",
    grade: "associated",
  },
  {
    title: "It works especially well for men.",
    note: "Counterintuitively, men showed less resistance to AI-based therapy than women in trials and formed stronger bonds with it, less shame, less fear of judgment, driven directly by anonymity. Real finding, small literature.",
    grade: "associated",
  },
  {
    title: "Entry point, not endpoint.",
    note: "The strongest results came from AI supporting a real therapist, not replacing one. One trial found AI-supported therapy cut depression scores 34 percent versus 20 percent for treatment as usual. The support case is stronger than the replacement case.",
    grade: "associated",
  },
  {
    title: "Watch for sycophancy.",
    note: "LLMs are tuned to agree. Real therapy requires gently challenging distorted thinking, and a system that reflects your state back amplified is the opposite of that. The behaviour is documented and acknowledged by model developers; that it produces worse mental health outcomes is inferred, not measured.",
    grade: "mechanistic",
  },
  {
    title: "No crisis coverage.",
    note: "It cannot assess imminent danger, refer to emergency services, or recommend hospitalisation. This is a factual capability limit, not a research question. Anything acute goes to a real person immediately, no exception.",
    grade: "established",
  },
  {
    title: "Track it, same as everything else.",
    note: "Use it because it's actually helping, not because it's the path of least friction. If it's not moving anything, that's data too.",
    grade: "associated",
  },
];

const dopamineDo = [
  { t: "Delay gratification", d: "anticipation drives more dopamine than the payoff itself" },
  { t: "Earn it first", d: "finish the set, the page, the song, before the reward" },
  { t: "Morning sunlight", d: "supports the circadian rhythm the reward system rides on" },
  { t: "Exercise", d: "associated with higher baseline receptor availability over time" },
  { t: "Protect sleep", d: "receptor sensitivity degrades under sleep debt" },
  { t: "Real reset when needed", d: "30 days full abstinence from one specific trigger, reintroduce carefully" },
];

const dopamineDont = [
  { t: "Supernormal stimuli", d: "infinite scroll, hyperpalatable food, porn hit harder and build tolerance fastest" },
  { t: "Stacking highs", d: "no recovery time between spikes accelerates the crash" },
  { t: "Trusting a blood test", d: "peripheral dopamine tells you almost nothing about your actual reward circuits" },
  { t: "A vague detox", d: "full trigger-specific abstinence or it isn't doing anything" },
  { t: "Passive default consumption", d: "autoplay and scroll short-circuit the effort-then-reward loop entirely" },
];

const flowRules: { title: string; note: string; grade: GradeLevel }[] = [
  {
    title: "Protect the substrate first.",
    note: "Sleep, dopamine hygiene, earned reward. Flow cannot run on a degraded system. Reasoned from the underlying neurochemistry rather than demonstrated by a trial that manipulated the substrate and measured flow.",
    grade: "mechanistic",
  },
  {
    title: "Engineer the challenge, on purpose.",
    note: "Challenge-to-skill balance as the entry condition for flow is long-standing psychology with real support. The specific figure, roughly 4 percent above current skill, comes from the Flow Genome Project and is a popularisation, not a measured constant. Use the principle, ignore the decimal.",
    grade: "mechanistic",
  },
  {
    title: "Remove self-monitoring friction.",
    note: "Single task, clear goal, immediate feedback, no interruptions. Transient hypofrontality, the prefrontal cortex quieting during flow, is genuinely observed in imaging. That these specific tactics reliably induce it is the inferred part.",
    grade: "mechanistic",
  },
  {
    title: "Skip brain-training apps.",
    note: "Multiple RCTs and meta-analyses find the improvement stays inside the game and does not transfer to real-world cognition. This is one of the strongest negative findings in the whole space, and it is graded Established because the absence of far transfer is what has actually been demonstrated.",
    grade: "established",
  },
  {
    title: "Creatine, modest expectations.",
    note: "Moderate-certainty meta-analysis evidence for memory specifically. Low certainty for overall cognitive function and executive function, where no significant effect was found. A targeted nudge, not a cognition-wide upgrade, and worth about 20 dollars a year.",
    grade: "associated",
  },
];

export default function MindPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">Protocol 004</p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        The body isn&apos;t the only thing that needs a protocol.
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">
        AI therapy gets dismissed as a toy or oversold as a replacement. The actual research lands
        in between, real but modest effects, and it works especially well for exactly the guy
        who&apos;d never book a real appointment. That&apos;s worth using deliberately, not by
        accident.
      </p>

      <StatsGrid stats={aiStats} />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">What&apos;s actually running</h2>
      <p className="mb-2 text-[0.9rem] text-muted-foreground">
        Every rule carries the honest strength of its evidence.{" "}
        <Link href="/" className="cta">
          What the grades mean
        </Link>
      </p>
      <ProtocolList items={aiRules} />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Dopamine: protect it, don&apos;t chase it</h2>
      <p className="mb-6 text-lg text-muted-foreground">
        &quot;Maximize dopamine&quot; is the wrong goal. Dopamine runs on a pleasure-pain seesaw,
        every spike gets counterbalanced by an equal dip below baseline. Chase the spikes and
        tolerance builds, baseline drops, and normal life stops producing reward at all. The
        actual goal is protecting sensitivity, not maxing output. There is also no meaningful way
        to measure it: blood and urine tests only catch peripheral dopamine and its metabolites,
        not the synaptic activity in the brain&apos;s reward circuits that actually matters. Skip
        anyone selling a dopamine test.
      </p>

      <p className="mb-6 text-[0.95rem] text-muted-foreground">
        Grade for this whole section: <Grade level="mechanistic" />. The seesaw model is a clinical
        framework, not a measured law, and it has been criticised for compressing a complicated
        system into one metaphor. Nearly every item below is reasoned from neurochemistry rather
        than tested as an intervention in humans. Two exceptions are stronger: that peripheral
        dopamine tests do not measure reward-circuit activity is settled, and receptor recovery
        after sustained abstinence has real imaging support.
      </p>

      <ProtocolTimeline rows={dopamineDo} label="Do" />
      <ProtocolTimeline rows={dopamineDont} label="Don't" />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Flow: the real &quot;fable ultracode&quot;</h2>
      <p className="mb-6 text-lg text-muted-foreground">
        Not a trait to install once, a state to trigger repeatedly. Flow&apos;s real signature is
        transient hypofrontality, the prefrontal cortex&apos;s self-monitoring, the inner narrator,
        measurably quieting down. Peak performance comes from less self-critical noise, not more
        processing switched on. It runs on the same neurochemical system (dopamine, norepinephrine,
        endorphins) the section above protects, and a fried reward system can&apos;t produce this
        cocktail on demand.
      </p>

      <ProtocolList items={flowRules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        The &quot;500 to 700 percent more creative in flow&quot; figure gets cited everywhere,
        including by people who should check it. It traces to the Flow Genome Project rather than
        to an independently replicated study. Treating it as directional, not precise.
      </p>

      <p className="mt-6">
        <Link href="/" className="cta">
          &larr; vitals.run
        </Link>
      </p>

      <SiteFooter label="mind protocol" />
    </>
  );
}
