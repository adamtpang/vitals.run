import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

const sql = neon(process.env.DATABASE_URL!);

export async function GET(req: NextRequest) {
  const limitParam = parseInt(req.nextUrl.searchParams.get("limit") || "30", 10);
  const limit = Math.min(limitParam || 30, 90);
  const rows = await sql`
    SELECT log_date::text, bedtime, wake_time, caffeine_cutoff_hit, last_meal_time,
           creatine_taken, training_day, protein_hit, mood, notes
    FROM daily_log
    ORDER BY log_date DESC
    LIMIT ${limit}
  `;
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  if (!b.log_date) {
    return NextResponse.json({ error: "log_date is required (YYYY-MM-DD)" }, { status: 400 });
  }
  const rows = await sql`
    INSERT INTO daily_log (
      log_date, bedtime, wake_time, caffeine_cutoff_hit, last_meal_time,
      creatine_taken, training_day, protein_hit, mood, notes
    ) VALUES (
      ${b.log_date}, ${b.bedtime || null}, ${b.wake_time || null},
      ${b.caffeine_cutoff_hit ?? null}, ${b.last_meal_time || null},
      ${b.creatine_taken ?? null}, ${b.training_day ?? null},
      ${b.protein_hit ?? null}, ${b.mood || null}, ${b.notes || null}
    )
    ON CONFLICT (log_date) DO UPDATE SET
      bedtime = EXCLUDED.bedtime,
      wake_time = EXCLUDED.wake_time,
      caffeine_cutoff_hit = EXCLUDED.caffeine_cutoff_hit,
      last_meal_time = EXCLUDED.last_meal_time,
      creatine_taken = EXCLUDED.creatine_taken,
      training_day = EXCLUDED.training_day,
      protein_hit = EXCLUDED.protein_hit,
      mood = EXCLUDED.mood,
      notes = EXCLUDED.notes
    RETURNING *
  `;
  return NextResponse.json(rows[0]);
}
