// Plain-words reasons for each lever. Direction of effect only. Every number on a lever card
// comes from lib/citations.ts, not from here.

import type { MetricId } from "./score";

export const LEVER_WHY: Record<MetricId, string> = {
  rhr: "Your resting heart rate ran above your own recent normal. Across many studies, a higher resting heart rate went with more cardiovascular disease.",
  hrv: "Your overnight HRV fell below your own recent normal. In people without known heart disease, low HRV went with more first cardiovascular events.",
  spo2: "You spent more of the night at low oxygen than your recent normal. In sleep clinic patients, more time at low oxygen went with more major heart events.",
  resp: "You breathed faster asleep than your recent normal. In older adults, a higher nightly breathing rate went with more cardiovascular deaths.",
  sleepDuration: "You slept less than your recent normal. Across many studies, short sleep went with more cardiovascular disease.",
  sleepRegularity: "Your sleep timing moved away from your recent normal. In a large cohort, irregular sleep went with more major heart events.",
  steps: "You walked less than your recent normal. In pooled cohorts, people who walked more had less cardiovascular disease.",
  hrDip: "Your heart rate dropped less at night than your recent normal. In one cohort, a small night-time drop went with more cardiovascular events.",
};

export const NEAR_BASELINE_WHY = "Near your baseline this morning. Nothing to change here.";
