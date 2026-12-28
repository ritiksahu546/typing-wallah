import fs from 'node:fs';
import path from 'node:path';
import { DAILY_PASSAGE_INDEX } from '../src/data/dailyPassageIndex';
import { getDailyFreePassage, getDayNumber } from '../src/utils/dailyChallenge';

// Pins the daily passage for every date in the window so that adding or
// removing library passages later can NEVER change a date's passage
// (daily competition fairness). Run ONCE; refuses to overwrite an
// existing schedule unless --force is passed, because regenerating
// after library changes would re-pin dates to different passages.
// Run: npx tsx scripts/gen-daily-schedule.ts
const START = '2026-12-29';
const DAYS = 731; // 2026-12-29 .. 2028-12-28
const outPath = path.join(process.cwd(), 'src/data/dailyPassageSchedule.ts');

if (fs.existsSync(outPath) && !process.argv.includes('--force')) {
  console.error('dailyPassageSchedule.ts already exists — refusing to re-pin. Use --force only before the window starts.');
  process.exit(1);
}

function dateStr(dayNumber: number): string {
  const d = new Date(dayNumber * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

const startDay = getDayNumber(START);
const series: Record<string, string[]> = {
  english: [],
  hindi: [],
  cpctEnglish: [],
  cpctHindi: []
};

for (let i = 0; i < DAYS; i++) {
  const d = dateStr(startDay + i);
  series.english.push(getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', d, undefined, 650)!.id);
  series.hindi.push(getDailyFreePassage(DAILY_PASSAGE_INDEX, 'hindi', d, undefined, 650)!.id);
  series.cpctEnglish.push(getDailyFreePassage(DAILY_PASSAGE_INDEX, 'english', d, 'cpct', 750, 600)!.id);
  series.cpctHindi.push(getDailyFreePassage(DAILY_PASSAGE_INDEX, 'hindi', d, 'cpct', 500, 400)!.id);
}

const fmt = (ids: string[]) =>
  ids.map((id, i) => (i % 4 === 0 ? '\n    ' : '') + `'${id}'`).join(', ');

const out = `/**
 * DATE-LOCKED daily passage schedule (pinned 29 Dec 2026).
 *
 * Daily passage date par lock hai: har date ka passage yahan pehle se
 * pin hai, isliye library me naye passage judne ya hatne se kisi date
 * ka daily passage kabhi nahi badlega (daily competition fairness).
 * DO NOT regenerate after library changes — scripts/gen-daily-schedule.ts
 * overwrite se mana karta hai. Window khatm hone se pehle agla window
 * nayi file/extension se jodo, purani dates mat badlo.
 */
export const DAILY_SCHEDULE_START = '${START}';
export const DAILY_SCHEDULE_DAYS = ${DAYS};

export const DAILY_PINNED_PASSAGES: Record<'english' | 'hindi' | 'cpctEnglish' | 'cpctHindi', string[]> = {
  english: [${fmt(series.english)}
  ],
  hindi: [${fmt(series.hindi)}
  ],
  cpctEnglish: [${fmt(series.cpctEnglish)}
  ],
  cpctHindi: [${fmt(series.cpctHindi)}
  ]
};
`;

fs.writeFileSync(outPath, out, 'utf-8');
console.log(`dailyPassageSchedule: ${DAYS} days pinned from ${START}, today eng=${series.english[0]} hin=${series.hindi[0]}`);
