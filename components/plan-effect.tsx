"use client";

import { useCheckins } from "@/components/checkins";
import { EffectList } from "@/components/effect-list";
import { NOT_STARTED } from "@/components/plan-today";
import { dayLabel } from "@/lib/format";
import { effectRowsFor, nightsSince, planStart, type NightPoint, type Normal } from "@/lib/plan-progress";

export const NEEDS_TWO_NIGHTS = "Needs two synced nights after you start.";

// The nights after the first tick, against the person's normal. It claims nothing until two of them have synced.
export function PlanEffect({ nights, normal }: { nights: NightPoint[]; normal: Normal }) {
  const { done } = useCheckins();
  const start = planStart(done);
  const rows = start ? effectRowsFor(nightsSince(nights, start), normal) : [];

  return (
    <div data-effect-block="plan">
      <h3 className="mt-6 text-sm font-medium text-muted">{start ? `Since you started on ${dayLabel(start)}, against your normal` : "Since you started, against your normal"}</h3>
      {!start ? (
        <p className="mt-3 text-muted" data-effect-state="not-started">
          {NOT_STARTED}
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-muted" data-effect-state="not-ready">
          {NEEDS_TWO_NIGHTS}
        </p>
      ) : (
        <EffectList rows={rows} />
      )}
    </div>
  );
}
