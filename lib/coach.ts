// The local coach. Deterministic, no model call, works offline.
// It explains levers from lib/citations.ts and hands every medical question to a clinician.

import { citation, shortRef } from "./citations";
import type { CoachContext } from "./forecast";
import { LEVER_WHY } from "./lever-copy";
import { protocolFor, type Action } from "./protocol";
import { METRICS, type MetricId } from "./score";

export type CoachReply = { text: string; protocol: Action[]; citationIds: string[]; clinician: boolean };

// Anything about symptoms, conditions, medicines, diagnosis or personal risk goes to a clinician.
const MEDICAL =
  /a-?fib|atrial|arrhythm|heart attack|cardiac arrest|stroke|chest (pain|tight|pressure)|faint|pass(ed|ing)? out|black(ed)? out|short(ness)? of breath|can'?t breathe|trouble breathing|palpitation|dizz|\bnumb(ness)?\b|symptom|diagnos|\bmeds?\b|medic|pill|dose|statin|beta.?blocker|prescri|percent risk|my risk|chance (of|that|i)|am i (dying|going to die|ok|okay|sick)|heart disease|hypertension|blood pressure|emergency|hospital|\ber\b|serious|dangerous|worr(y|ied|ying)|doctor|should i be (scared|concerned)|do i have|have i got|apn(o)?ea|\bcondition\b|disease|disorder|illness|cancer|diabet|cholesterol|supplement|life expectancy|how long will i live/i;

export const CLINICIAN_TEXT =
  "That is a medical question, and Vitals cannot answer it. Vitals is a wellness index built from your band. It cannot assess symptoms, conditions, medicines, or personal risk. Please contact a clinician about this. If you have chest pain, fainting, or severe shortness of breath, call emergency care now.";

function leverSentence(metric: MetricId): string {
  const source = citation(METRICS[metric].citationId);
  return `${METRICS[metric].label}: ${LEVER_WHY[metric]} Source: ${shortRef(source)}, ${source.hrLabel} (doi:${source.doi}).`;
}

export function isMedicalQuestion(prompt: string): boolean {
  return MEDICAL.test(prompt);
}

const WHAT_IF = /what if|if i |predict|forecast|get (me|it|my)|how (low|high|much|far)|improve|raise (my|the|it)|lower (my|the|it)|bring (it|my)|drop|move (my|the|it)/;
const WHY_NUMBER = /why (did|do|is|am|was).*(number|score|strain|\d)|how (is|was|did).*(made|calculated|worked out|scored|work)|rubric|weight|formula|break ?down|explain (my|the|this) (number|score)/;

/** "Heart Recovery 28 is 100 minus a weighted sum..." in plain words, from the signals that went into it. */
function whyNumber(context: CoachContext): string {
  const moved = context.signals.filter((s) => s.z > 0);
  const parts = moved.slice(0, 3).map((s) => {
    const reading = s.value && s.normal ? ` was ${s.value} against your normal of ${s.normal}` : " sat on the wrong side of your normal";
    return `${s.label}${reading}, ${s.z.toFixed(1)} times your usual night-to-night swing, and it counts ${s.weightPct}%.`;
  });
  const lead = `Heart Recovery ${100 - context.strain} is 100 minus a weighted sum of how far each signal sat from your own normal.`;
  if (parts.length === 0) return `${lead} Nothing sat on the wrong side of your normal that night.`;
  return `${lead} ${parts.join(" ")} Each weight comes from a published study. 100 means every signal sat at your normal or better. The scale is ours, not a published risk score.`;
}

/** The what-if, read off the same arithmetic as the number. */
function whatIf(context: CoachContext): string {
  if (context.forecast.length === 0) return `Heart Recovery is ${100 - context.strain} and nothing sat on the wrong side of your normal, so there is no single signal to move.`;
  const lines = context.forecast.slice(0, 3).map((f) => `If ${f.label.toLowerCase().replace("hrv", "HRV")} returns to your normal, Heart Recovery goes from ${100 - context.strain} to ${100 - f.to}.`);
  return `${lines.join(" ")} This is arithmetic on your own night, not a promise. Vitals does not know how fast your body responds, which is what the game plan and your own nights are for.`;
}

export function localCoachReply(prompt: string, topLevers: MetricId[], context?: CoachContext): CoachReply {
  const protocol = protocolFor(topLevers);
  if (isMedicalQuestion(prompt)) return { text: CLINICIAN_TEXT, protocol, citationIds: [], clinician: true };

  const citationIds = topLevers.map((m) => METRICS[m].citationId);
  const q = prompt.toLowerCase();
  const first = topLevers[0];
  let text: string;

  if (context && WHY_NUMBER.test(q)) {
    text = whyNumber(context);
  } else if (context && WHAT_IF.test(q)) {
    text = `${whatIf(context)} The four items below are the plan.`;
  } else if (topLevers.length === 0) {
    text = "Nothing moved away from your recent normal. Keep the four basics below and check the trend again.";
  } else if (/stud|cit|source|paper|evidence|research|proof|doi|where.*from/.test(q)) {
    text = `These are the studies behind your levers. ${topLevers.map(leverSentence).join(" ")} They describe large groups of people, not you personally.`;
  } else if (/protocol|48|plan|tonight|today|what (should|do) i|checkbox|experiment|how long/.test(q)) {
    text = `Your plan is the four items below, picked from your top levers. Start any day, wear the band overnight, and after two nights compare your mornings. It starts with ${METRICS[first].label.toLowerCase()}, your biggest lever.`;
  } else {
    const named = topLevers.find((m) => q.includes(METRICS[m].label.toLowerCase().split(" ").pop() as string)) ?? first;
    text = `${leverSentence(named)} The four items below are the plan.`;
  }
  return { text, protocol, citationIds, clinician: false };
}
