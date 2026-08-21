import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolTimeline, ProtocolList } from "@/components/protocol";

export const metadata: Metadata = {
  title: "Mind Protocol - vitals.run",
  description:
    "Does AI therapy actually work, especially for men? What the research says, and where the real risk is. Adam Pang's mental protocol.",
};

const aiStats = [
  { label: "Role", value: "Supplement, not replacement" },
  { label: "Best for", value: "Low-barrier entry point" },
  { label: "Biggest risk", value: "Sycophancy" },
  { label: "Escalation", value: "Real human, if acute" },
];

const aiRules = [
  { title: "It works, modestly, not hype.", note: "RCTs show real but small effect sizes for CBT-structured chatbots on mild-to-moderate depression and anxiety. Not nothing, not a miracle." },
  { title: "It works especially well for men.", note: "Counterintuitively, men showed less resistance to AI-based therapy than women in trials and formed stronger bonds with it, less shame, less fear of judgment, driven directly by anonymity." },
  { title: "Entry point, not endpoint.", note: "The strongest results came from AI supporting a real therapist, not replacing one. Fully self-guided AI-only therapy hasn't beaten standard self-guided care in the larger trials." },
  { title: "Watch for sycophancy.", note: "LLMs are tuned to agree. Real therapy requires gently challenging distorted thinking, a system that just reflects your state back at you, amplified, is the opposite of that." },
  { title: "No crisis coverage.", note: "It can't assess imminent danger or refer to emergency care. Anything acute goes to a real person, immediately, no exception." },
  { title: "Track it, same as everything else.", note: "Use it because it's actually helping, not because it's the path of least friction. If it's not moving anything, that's data too." },
];

const dopamineDo = [
  { t: "Delay gratification", d: "anticipation drives more dopamine than the payoff itself" },
  { t: "Earn it first", d: "finish the set, the page, the song, before the reward" },
  { t: "Morning sunlight", d: "supports the circadian dopamine rhythm" },
  { t: "Exercise", d: "raises baseline receptor availability over time" },
  { t: "Protect sleep", d: "receptor sensitivity crashes under sleep debt" },
  { t: "Real reset when needed", d: "30 days full abstinence from one specific trigger, reintroduce carefully" },
];

const dopamineDont = [
  { t: "Supernormal stimuli", d: "infinite scroll, hyperpalatable food, porn hit harder and build tolerance fastest" },
  { t: "Stacking highs", d: "no recovery time between spikes accelerates the crash" },
  { t: "Trusting a blood test", d: "peripheral dopamine tells you almost nothing about your actual reward circuits" },
  { t: 'A vague "detox"', d: "full trigger-specific abstinence or it isn't doing anything" },
  { t: "Passive default consumption", d: "autoplay and scroll short-circuit the effort-then-reward loop entirely" },
];

const flowRules = [
  { title: "Protect the substrate first.", note: "Sleep, dopamine hygiene, earned reward. Flow can't run on a degraded system, this is the prerequisite, not optional." },
  { title: "Engineer the challenge, on purpose.", note: "Roughly 4% above current skill is the real trigger. Too easy, no flow. Too hard, anxiety instead." },
  { title: "Remove self-monitoring friction.", note: "Single task, clear goal, immediate feedback, no interruptions, this is what lets the inner narrator quiet down." },
  { title: "Skip brain-training apps.", note: "Multiple RCTs and meta-analyses find the improvement stays in the game, it doesn't transfer to real cognition. Not a real lever." },
  { title: "Creatine, modest expectations.", note: "Moderate evidence for memory specifically. Low-certainty for overall cognitive function or executive function. A targeted nudge, not a cognition-wide upgrade." },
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
      <ProtocolList items={aiRules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Which tool, if any, is actually in rotation is still being confirmed. This page states the
        research and the ground rules now, and fills in the specific practice once it&apos;s
        locked and actually running, same standard as the rest of the site.
      </p>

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

      <ProtocolTimeline rows={dopamineDo} label="Do" />
      <ProtocolTimeline rows={dopamineDont} label="Don't" />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Flow: the real &quot;fable ultracode&quot;</h2>
      <p className="mb-6 text-lg text-muted-foreground">
        Not a trait to install once, a state to trigger repeatedly. Flow&apos;s real signature is
        transient hypofrontality, the prefrontal cortex&apos;s self-monitoring, the inner narrator,
        measurably quiets down. Peak performance comes from less self-critical noise, not more
        processing switched on. It runs on the same neurochemical system (dopamine, norepinephrine,
        endorphins) the section above protects, a fried reward system can&apos;t produce this
        cocktail on demand.
      </p>

      <ProtocolList items={flowRules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        The &quot;500-700% more creative in flow&quot; stat gets cited everywhere. Treating it as
        directional, not precise, until the underlying methodology is actually checked.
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
