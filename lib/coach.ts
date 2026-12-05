// The local coach. Deterministic, no model call, works offline.
// It explains levers from lib/citations.ts and hands every medical question to a clinician.

import { citation, shortRef } from "./citations";
import { LEVER_WHY } from "./lever-copy";
import { protocolFor, type Action } from "./protocol";
import { METRICS, type MetricId } from "./score";

export type CoachReply = { text: string; protocol: Action[]; citationIds: string[]; clinician: boolean };

// Anything about symptoms, conditions, medicines, diagnosis or personal risk goes to a clinician.
const MEDICAL =
  /a-?fib|atrial|arrhythm|heart attack|cardiac arrest|stroke|chest (pain|tight|pressure)|faint|pass(ed|ing)? out|black(ed)? out|short(ness)? of breath|can'?t breathe|trouble breathing|palpitation|dizz|\bnumb(ness)?\b|symptom|diagnos|\bmeds?\b|medic|pill|dose|statin|beta.?blocker|prescri|percent risk|my risk|chance (of|that|i)|am i (dying|going to die|ok|okay|sick)|heart disease|hypertension|blood pressure|emergency|hospital|\ber\b|serious|dangerous|worr(y|ied|ying)|doctor|should i be (scared|concerned)/i;

export const CLINICIAN_TEXT =
  "That is a medical question, and Vitals cannot answer it. Vitals is a wellness strain index built from your band. It cannot assess symptoms, conditions, medicines, or personal risk. Please contact a clinician about this. If you have chest pain, fainting, or severe shortness of breath, call emergency care now.";

function leverSentence(metric: MetricId): string {
  const source = citation(METRICS[metric].citationId);
  return `${METRICS[metric].label}: ${LEVER_WHY[metric]} Source: ${shortRef(source)}, ${source.hrLabel} (doi:${source.doi}).`;
}

export function isMedicalQuestion(prompt: string): boolean {
  return MEDICAL.test(prompt);
}

export function localCoachReply(prompt: string, topLevers: MetricId[]): CoachReply {
  const protocol = protocolFor(topLevers);
  if (isMedicalQuestion(prompt)) return { text: CLINICIAN_TEXT, protocol, citationIds: [], clinician: true };

  const citationIds = topLevers.map((m) => METRICS[m].citationId);
  const q = prompt.toLowerCase();
  const first = topLevers[0];
  let text: string;

  if (topLevers.length === 0) {
    text = "Nothing moved away from your recent normal. Keep the four basics below for the next 48 hours and check the trend again.";
  } else if (/stud|cit|source|paper|evidence|research|proof|doi|where.*from/.test(q)) {
    text = `These are the studies behind your levers. ${topLevers.map(leverSentence).join(" ")} They describe large groups of people, not you personally.`;
  } else if (/protocol|48|plan|tonight|today|what (should|do) i|checkbox|experiment|how long/.test(q)) {
    text = `Your plan for the next 48 hours is the four items below, picked from your top levers. Do them today and tomorrow, wear the band overnight, then compare your mornings. It starts with ${METRICS[first].label.toLowerCase()}, your biggest lever.`;
  } else {
    const named = topLevers.find((m) => q.includes(METRICS[m].label.toLowerCase().split(" ").pop() as string)) ?? first;
    text = `${leverSentence(named)} The four items below are the plan for the next 48 hours.`;
  }
  return { text, protocol, citationIds, clinician: false };
}
