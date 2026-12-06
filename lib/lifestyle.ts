// The onboarding questions: two about the person (age, gender), then five about habits and what each answer does to the game plan.
// Pure, so the browser can run it on answers it keeps itself. The answers are stored on the phone only.
// They are sent along when the person asks the coach a question, so the coach can use them, and are not stored there.
// An answer can only take a habit out of the plan, because the person already does it.
// It never changes the number, and it never adds a claim about the person.
// Age and gender are context only. The score and the plan do not read them, because the score has no sourced ranges by age or sex.

import type { Plan, PlanItem } from "./plan";
import type { ActionId } from "./protocol";

export type QuestionId = "alcohol" | "caffeine" | "training" | "schedule" | "activity";

export type Option = { id: string; label: string };

export type Question = {
  id: QuestionId;
  ask: string;
  options: Option[];
  /** The habit this question is about. */
  habit: ActionId;
  /** The answer that means the person already does that habit. */
  already: string;
  /** How that answer reads back in the summary. */
  strength: string;
};

export const QUESTIONS: Question[] = [
  {
    id: "alcohol",
    ask: "Do you drink alcohol in the evening?",
    options: [
      { id: "never", label: "Never" },
      { id: "sometimes", label: "Sometimes" },
      { id: "often", label: "Most nights" },
    ],
    habit: "no-late",
    already: "never",
    strength: "No evening alcohol",
  },
  {
    id: "caffeine",
    ask: "Do you have caffeine after 2 PM?",
    options: [
      { id: "never", label: "Never" },
      { id: "sometimes", label: "Sometimes" },
      { id: "often", label: "Most days" },
    ],
    habit: "no-caffeine",
    already: "never",
    strength: "No caffeine after 2 PM",
  },
  {
    id: "training",
    ask: "How often do you train hard?",
    options: [
      { id: "never", label: "Never" },
      { id: "some", label: "1 to 3 days a week" },
      { id: "often", label: "4 days or more" },
    ],
    habit: "no-hard",
    already: "never",
    strength: "No hard training to back off from",
  },
  {
    id: "schedule",
    ask: "Do you wake at about the same time each day?",
    options: [
      { id: "steady", label: "Yes, within 30 minutes" },
      { id: "weekdays", label: "On weekdays only" },
      { id: "varies", label: "It varies" },
    ],
    habit: "wake",
    already: "steady",
    strength: "A steady wake time",
  },
  {
    id: "activity",
    ask: "How much do you move on a normal day?",
    options: [
      { id: "sitting", label: "Mostly sitting" },
      { id: "some", label: "On my feet some of the day" },
      { id: "active", label: "Walking most of the day" },
    ],
    habit: "steps",
    already: "active",
    strength: "An active day",
  },
];

export type AboutId = "age" | "gender";

export type AboutQuestion = { id: AboutId; ask: string; options: Option[]; /** How a real answer reads back. */ label: string };

/** The answer that means the person would rather not say. It is stored so the question is not asked again. */
export const SKIP = "skip";

export const ABOUT: AboutQuestion[] = [
  {
    id: "age",
    ask: "How old are you?",
    options: [
      { id: "under-30", label: "Under 30" },
      { id: "30-44", label: "30 to 44" },
      { id: "45-59", label: "45 to 59" },
      { id: "60-plus", label: "60 or older" },
      { id: SKIP, label: "Prefer not to say" },
    ],
    label: "Age",
  },
  {
    id: "gender",
    ask: "What is your gender?",
    options: [
      { id: "woman", label: "Woman" },
      { id: "man", label: "Man" },
      { id: "other", label: "Non-binary or another" },
      { id: SKIP, label: "Prefer not to say" },
    ],
    label: "Gender",
  },
];

/** Every question in the order it is asked. */
export const ALL: (AboutQuestion | Question)[] = [...ABOUT, ...QUESTIONS];

export type Answers = Partial<Record<QuestionId | AboutId, string>>;

/** Keeps only known questions with a known option. Anything else in storage is dropped. */
export function cleanAnswers(raw: unknown): Answers {
  if (!raw || typeof raw !== "object") return {};
  const out: Answers = {};
  for (const question of ALL) {
    const value = (raw as Record<string, unknown>)[question.id];
    if (typeof value === "string" && question.options.some((o) => o.id === value)) out[question.id] = value;
  }
  return out;
}

export function answeredAll(answers: Answers): boolean {
  return ALL.every((q) => answers[q.id] !== undefined);
}

/** The first question with no answer yet, or null when all are answered. */
export function nextQuestion(answers: Answers): AboutQuestion | Question | null {
  return ALL.find((q) => answers[q.id] === undefined) ?? null;
}

/** The last answered question that comes before this one, for Back. Null on the first. */
export function previousQuestion(answers: Answers, current: { id: string }): AboutQuestion | Question | null {
  const at = ALL.findIndex((q) => q.id === current.id);
  return ALL.slice(0, at).reverse().find((q) => answers[q.id] !== undefined) ?? null;
}

/** Habits the person says they already do. */
export function habitsAlready(answers: Answers): ActionId[] {
  return QUESTIONS.filter((q) => answers[q.id] === q.already).map((q) => q.habit);
}

/** What the person told us, read back: what they already do, and what they said they do not. */
export function lifestyleRead(answers: Answers): { about: string[]; strengths: string[]; open: string[] } {
  const answered = QUESTIONS.filter((q) => answers[q.id] !== undefined);
  return {
    // "Prefer not to say" reads back as nothing.
    about: ABOUT.filter((q) => answers[q.id] !== undefined && answers[q.id] !== SKIP).map(
      (q) => `${q.label}: ${(q.options.find((o) => o.id === answers[q.id]) as Option).label.toLowerCase()}`,
    ),
    strengths: answered.filter((q) => answers[q.id] === q.already).map((q) => q.strength),
    open: answered
      .filter((q) => answers[q.id] !== q.already)
      .map((q) => `${q.ask.replace(/\?$/, "")}: ${(q.options.find((o) => o.id === answers[q.id]) as Option).label.toLowerCase()}`),
  };
}

/** The answers as plain lines for the coach. Built only from the fixed questions and options, never from free text. */
export function coachLines(answers: Answers): string[] {
  const read = lifestyleRead(answers);
  return [...read.about, ...read.strengths.map((s) => `Says they already have: ${s.toLowerCase()}`), ...read.open];
}

export type PersonalPlan = { plan: Plan; already: PlanItem[] };

/**
 * The same plan without the habits the person already does. A signal left with no habit is dropped from the groups.
 * The night's number and the whole-plan number are untouched. The first target follows the biggest signal that still has a habit.
 */
export function personalPlan(plan: Plan, answers: Answers): PersonalPlan {
  const skip = new Set<string>(habitsAlready(answers));
  if (skip.size === 0) return { plan, already: [] };
  const already = plan.groups.flatMap((group) => group.items.filter((item) => skip.has(item.id)));
  if (already.length === 0) return { plan, already: [] };
  const groups = plan.groups.map((group) => ({ ...group, items: group.items.filter((item) => !skip.has(item.id)) })).filter((group) => group.items.length > 0);
  // points is what the number gains with that one signal at normal, so the first target is the real strain less those points.
  const top = groups[0]?.signal;
  return { plan: { ...plan, groups, first: top ? plan.real - top.points : plan.real }, already };
}
