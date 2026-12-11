import { execute, query, queryOne } from '../db.ts';

export class StreakService {
  static getLocalDateString(date = new Date(), timeZone = 'Asia/Kolkata'): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);
  }

  static async recordAcceptedActivity(
    candidateId: string,
    isDailyChallenge: boolean,
    timeZone = 'Asia/Kolkata'
  ): Promise<void> {
    const today = this.getLocalDateString(new Date(), timeZone);
    await execute(
      `INSERT INTO candidate_daily_activity (candidate_id, activity_date, accepted_count, daily_challenge_completed)
       VALUES ($1, $2, 1, $3)
       ON CONFLICT(candidate_id, activity_date) DO UPDATE SET
         accepted_count = candidate_daily_activity.accepted_count + 1,
         daily_challenge_completed = GREATEST(candidate_daily_activity.daily_challenge_completed, EXCLUDED.daily_challenge_completed)`,
      [candidateId, today, isDailyChallenge ? 1 : 0]
    );
  }

  static async getCandidateStats(candidateId: string, timeZone = 'Asia/Kolkata') {
    const rows = await query<{
      activity_date: string;
      accepted_count: number;
      daily_challenge_completed: number;
    }>(
      `SELECT activity_date, accepted_count, daily_challenge_completed
       FROM candidate_daily_activity
       WHERE candidate_id = $1 AND accepted_count > 0
       ORDER BY activity_date ASC`,
      [candidateId]
    );

    const totalActiveDays = rows.length;
    const solvedRow = await queryOne<{ cnt: string }>(
      `SELECT COUNT(DISTINCT question_id) as cnt
       FROM coding_submissions
       WHERE candidate_id = $1 AND verdict = 'Accepted'`,
      [candidateId]
    );

    const activeSet = new Set(rows.map((r) => r.activity_date));
    const todayStr = this.getLocalDateString(new Date(), timeZone);
    const yesterdayDate = new Date(Date.now() - 86_400_000);
    const yesterdayStr = this.getLocalDateString(yesterdayDate, timeZone);

    // Longest streak
    let longestStreak = 0;
    let run = 0;
    let prevTime: number | null = null;
    for (const r of rows) {
      const t = new Date(`${r.activity_date}T00:00:00Z`).getTime();
      if (prevTime !== null && t - prevTime === 86_400_000) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longestStreak) longestStreak = run;
      prevTime = t;
    }

    // Current streak (counts today if active, or yesterday if today not yet active)
    let currentStreak = 0;
    let cursorStr = activeSet.has(todayStr)
      ? todayStr
      : activeSet.has(yesterdayStr)
        ? yesterdayStr
        : null;

    if (cursorStr) {
      let cursorMs = new Date(`${cursorStr}T00:00:00Z`).getTime();
      while (true) {
        const dStr = new Date(cursorMs).toISOString().slice(0, 10);
        if (activeSet.has(dStr)) {
          currentStreak += 1;
          cursorMs -= 86_400_000;
        } else {
          break;
        }
      }
    }

    const todayRow = rows.find((r) => r.activity_date === todayStr);

    return {
      currentStreak,
      longestStreak,
      totalActiveDays,
      totalAcceptedProblems: solvedRow.cnt,
      dailyChallengeCompletedToday: Boolean(todayRow?.daily_challenge_completed),
      timezone: timeZone,
      today: todayStr,
    };
  }

  static getMonthlyCalendar(candidateId: string, year: number, month: number) {
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    const rows = db
      .prepare(
        `SELECT activity_date, accepted_count, daily_challenge_completed
         FROM candidate_daily_activity
         WHERE candidate_id = ? AND activity_date LIKE ?
         ORDER BY activity_date ASC`
      )
      .all(candidateId, `${prefix}-%`) as Array<{
      activity_date: string;
      accepted_count: number;
      daily_challenge_completed: number;
    }>;

    return { year, month, days: rows };
  }
}
