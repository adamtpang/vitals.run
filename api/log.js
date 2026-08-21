const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const limit = Math.min(parseInt(req.query.limit, 10) || 30, 90);
    const rows = await sql`
      SELECT log_date, bedtime, wake_time, caffeine_cutoff_hit, last_meal_time,
             creatine_taken, training_day, protein_hit, mood, notes
      FROM daily_log
      ORDER BY log_date DESC
      LIMIT ${limit}
    `;
    res.status(200).json(rows);
    return;
  }

  if (req.method === 'POST') {
    const b = req.body || {};
    if (!b.log_date) {
      res.status(400).json({ error: 'log_date is required (YYYY-MM-DD)' });
      return;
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
    res.status(200).json(rows[0]);
    return;
  }

  res.status(405).json({ error: 'method not allowed' });
};
