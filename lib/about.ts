// "About you": free text the person pastes in so the coach can fit its answer to their life.
// It lives on their phone, goes to the server only with a coach question, and is never stored or logged there.

export const ABOUT_KEY = "vitals:about";
export const ABOUT_MAX = 1200;

/** The prompt a person can give their own AI assistant to get a short profile to paste back. */
export const ABOUT_PROMPT =
  "From what you know about me, write a short profile for a heart health coach, in under 150 words. Cover: my city or area, my age range, my usual schedule (work hours, when I sleep and wake), how active I am and what activity I enjoy, my eating and drinking habits, and what gets in the way of walking, sleep or exercise. Plain sentences. Leave out my name, address, contact details and any medical records.";

/** Keeps only plain text of a sane length, and drops anything shaped like contact details. */
export function cleanAbout(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, " ")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[<>{}`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, ABOUT_MAX);
}
