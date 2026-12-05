export type Check = { name: string; ok: boolean; note?: string };

export type Row = {
  eval: string;
  score: number | null;
  threshold: number;
  pass: "pass" | "fail" | "skip";
  blocking: boolean;
  details: string;
};

export function check(name: string, fn: () => boolean | string): Check {
  try {
    const result = fn();
    return typeof result === "string" ? { name, ok: false, note: result } : { name, ok: result };
  } catch (error) {
    return { name, ok: false, note: String(error) };
  }
}

/** A percent-of-checks row with a threshold of 100. */
export function percentRow(name: string, checks: Check[]): Row {
  const passed = checks.filter((c) => c.ok).length;
  const score = checks.length === 0 ? 0 : Math.round((1000 * passed) / checks.length) / 10;
  const failed = checks.filter((c) => !c.ok).map((c) => (c.note ? `${c.name}: ${c.note}` : c.name));
  return {
    eval: name,
    score,
    threshold: 100,
    pass: score >= 100 ? "pass" : "fail",
    blocking: true,
    details: failed.length ? `failed: ${failed.join(" | ")}` : `${passed} of ${checks.length} checks`,
  };
}
