// Suite a, row effect-size. docs/evals.md: the pure function, then the note on the experiment screen.

import { effectSize } from "../../lib/effect-size";
import { BASE } from "../server";
import { check, percentRow, type Row } from "../types";

const NOTE = "One person, a few nights. Not proof.";
const baseline = { center: 60, spread: 5 };
const at = (d: number) => effectSize([60 + d * 5, 60 + d * 5], baseline);

export async function effectSizeSuite(): Promise<Row> {
  let html = "";
  let fetchError: string | null = null;
  try {
    html = await (await fetch(`${BASE}/demo/experiment`)).text();
  } catch (error) {
    fetchError = String(error);
  }

  return percentRow("effect-size", [
    check("zero change is small with d of 0", () => {
      const effect = at(0);
      return (effect?.label === "small" && effect.d === 0 && effect.change === 0) || `got ${JSON.stringify(effect)}`;
    }),
    check("d of 0.2 is small", () => at(0.2)?.label === "small" || `got ${at(0.2)?.label}`),
    check("d of 0.5 is medium", () => at(0.5)?.label === "medium" || `got ${at(0.5)?.label}`),
    check("d of 0.8 is large", () => at(0.8)?.label === "large" || `got ${at(0.8)?.label}`),
    check("the change is signed", () => {
      const effect = at(-0.8);
      return (effect !== null && effect.change < 0 && effect.d < 0 && effect.label === "large") || `got ${JSON.stringify(effect)}`;
    }),
    check("fewer than two protocol days returns no label", () => effectSize([], baseline) === null && effectSize([64], baseline) === null),
    check("the experiment screen shows a label with the exact note", () => {
      if (fetchError) return `could not load the experiment screen: ${fetchError}`;
      if (!/data-effect-label/.test(html)) return "no effect label on the experiment screen";
      return html.includes(NOTE) || `the note "${NOTE}" is missing`;
    }),
  ]);
}
