// The three bands of Heart Strain. Kept in its own small file so the browser can use it
// without loading the scoring model.

export type StrainWord = "Strained" | "Raised" | "Steady";

/**
 * One word for a Heart Strain number. The ring colour and the chips on the Others screen use the same
 * bands, so the word and the colour can never disagree. It describes the night, not a condition.
 */
export const STRAIN_BANDS: { word: StrainWord; from: number; to: number; fill: string }[] = [
  { word: "Steady", from: 0, to: 33, fill: "bg-good" },
  { word: "Raised", from: 34, to: 66, fill: "bg-warn" },
  { word: "Strained", from: 67, to: 100, fill: "bg-bad" },
];

export function strainWord(heartStrain: number): StrainWord {
  if (heartStrain >= STRAIN_BANDS[2].from) return "Strained";
  return heartStrain >= STRAIN_BANDS[1].from ? "Raised" : "Steady";
}
