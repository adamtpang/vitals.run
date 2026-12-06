// The three bands of Heart Strain. Kept in its own small file so the browser can use it
// without loading the scoring model.

export type StrainWord = "Strained" | "Raised" | "Steady";

/**
 * One word for a Heart Strain number. The ring colour and the chips on the Others screen use the same
 * bands, so the word and the colour can never disagree. It describes the night, not a condition.
 */
/** The name of the number on screen. Vitals' own, not the band maker's score of the same name. */
export const SCORE_NAME = "Heart Recovery";

/** The number people see: 100 minus strain, so higher is better. */
export function shownScore(heartStrain: number): number {
  return 100 - heartStrain;
}

const SHOWN_WORD: Record<StrainWord, string> = { Strained: "Low", Raised: "Fair", Steady: "Strong" };

/** The word people see next to the number. Same three bands as strainWord. */
export function shownWord(heartStrain: number): string {
  return SHOWN_WORD[strainWord(heartStrain)];
}

export const STRAIN_BANDS: { word: StrainWord; from: number; to: number; fill: string }[] = [
  { word: "Steady", from: 0, to: 33, fill: "bg-good" },
  { word: "Raised", from: 34, to: 66, fill: "bg-warn" },
  { word: "Strained", from: 67, to: 100, fill: "bg-bad" },
];

export function strainWord(heartStrain: number): StrainWord {
  if (heartStrain >= STRAIN_BANDS[2].from) return "Strained";
  return heartStrain >= STRAIN_BANDS[1].from ? "Raised" : "Steady";
}
