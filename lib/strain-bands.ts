// The three bands of Heart Strain. Kept in its own small file so the browser can use it
// without loading the scoring model.

export type StrainWord = "Strained" | "Raised" | "Steady";

/**
 * One word for a Heart Strain number. The ring colour and the chips on the Others screen use the same
 * bands, so the word and the colour can never disagree. It describes the night, not a condition.
 */
export function strainWord(heartStrain: number): StrainWord {
  if (heartStrain >= 67) return "Strained";
  return heartStrain >= 34 ? "Raised" : "Steady";
}
