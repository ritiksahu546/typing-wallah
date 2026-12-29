import { DailyChallengeContext, ExamId, HindiKeyboardLayout, Language } from '../types';
import { DAILY_PINNED_PASSAGES, DAILY_SCHEDULE_START } from '../data/dailyPassageSchedule';
import { matchesDailyLanguage } from './passageLanguage';

export interface DailyChallengeScheduleItem {
  id: string;
  passageId: string;
  title: string;
  language: Language;
  examId: ExamId;
  examName: string;
  durationSeconds: number;
  targetWpm: number;
  category: string;
  description: string;
}

export const ENGLISH_DAILY_ROTATION: DailyChallengeScheduleItem[] = [
  {
    id: 'dc-eng-1',
    passageId: 'eng-free-01',
    title: 'Welcome to Typing Wallah',
    language: 'english',
    examId: 'cpct',
    examName: 'MP CPCT English',
    durationSeconds: 300,
    targetWpm: 30,
    category: 'Daily Fundamentals',
    description: 'Foundational touch typing rhythm and home row accuracy under timed conditions.'
  },
  {
    id: 'dc-eng-2',
    passageId: 'eng-free-02',
    title: 'Micro, Small and Medium Enterprises',
    language: 'english',
    examId: 'patna-hc',
    examName: 'Patna High Court',
    durationSeconds: 300,
    targetWpm: 40,
    category: 'Economic Policy',
    description: 'Formal administrative essay testing multi-word compounds and steady cadence.'
  },
  {
    id: 'dc-eng-3',
    passageId: 'syl-ssc-eng-01',
    title: 'General Administration and Public Grievances',
    language: 'english',
    examId: 'ssc-chsl',
    examName: 'SSC CHSL Tier-II',
    durationSeconds: 300,
    targetWpm: 35,
    category: 'Administrative Governance',
    description: 'Official ministerial typing passage with capitalization and punctuation discipline.'
  },
  {
    id: 'dc-eng-4',
    passageId: 'syl-cpct-eng-01',
    title: 'Fundamentals of Computer Systems',
    language: 'english',
    examId: 'cpct',
    examName: 'MP CPCT English',
    durationSeconds: 300,
    targetWpm: 30,
    category: 'Computer Proficiency',
    description: 'Core CPCT computer terminology with strict accuracy benchmarks.'
  },
  {
    id: 'dc-eng-5',
    passageId: 'eng-free-03',
    title: 'Urbanisation and Smart Cities',
    language: 'english',
    examId: 'high-court',
    examName: 'High Court Assistant',
    durationSeconds: 300,
    targetWpm: 35,
    category: 'Urban Governance',
    description: 'Judicial and municipal administration vocabulary for legal aspirants.'
  },
  {
    id: 'dc-eng-6',
    passageId: 'syl-rrb-eng-01',
    title: 'Indian Railways Operational Efficiency',
    language: 'english',
    examId: 'rrb-ntpc',
    examName: 'RRB NTPC Typing Skill',
    durationSeconds: 300,
    targetWpm: 30,
    category: 'Railway Transport',
    description: 'Technical operations text evaluated with strict zero-skip discipline.'
  },
  {
    id: 'dc-eng-7',
    passageId: 'syl-court-eng-01',
    title: 'Constitutional Governance and Rule of Law',
    language: 'english',
    examId: 'patna-hc',
    examName: 'Patna High Court Assistant',
    durationSeconds: 300,
    targetWpm: 40,
    category: 'Judicial & Legal',
    description: 'High-speed 40 WPM benchmark passage for High Court and judicial assistant tests.'
  }
];

export const HINDI_DAILY_ROTATION: DailyChallengeScheduleItem[] = [
  {
    id: 'dc-hin-1',
    passageId: 'hin-free-01',
    title: 'कंप्यूटर और टंकण कला का प्रारंभिक परिचय',
    language: 'hindi',
    examId: 'cpct',
    examName: 'MP CPCT Hindi',
    durationSeconds: 300,
    targetWpm: 20,
    category: 'टंकण दक्षता',
    description: 'मंगल फॉन्ट पर रेमिंगटन गेल और इनस्क्रिप्ट लेआउट का बुनियादी अभ्यास।'
  },
  {
    id: 'dc-hin-2',
    passageId: 'hin-free-02',
    title: 'मध्य प्रदेश में सुशासन एवं डिजिटल नवाचार',
    language: 'hindi',
    examId: 'cpct',
    examName: 'MP CPCT Hindi',
    durationSeconds: 300,
    targetWpm: 20,
    category: 'CPCT विशेष',
    description: 'सीपीसीटी परीक्षा पैटर्न पर आधारित 20 शब्द प्रति मिनट का शुद्धता अभ्यास।'
  },
  {
    id: 'dc-hin-3',
    passageId: 'syl-cpct-hin-01',
    title: 'कंप्यूटर नेटवर्क एवं सूचना प्रौद्योगिकी',
    language: 'hindi',
    examId: 'cpct',
    examName: 'MP CPCT Hindi',
    durationSeconds: 300,
    targetWpm: 20,
    category: 'सूचना प्रौद्योगिकी',
    description: 'कंप्यूटर शब्दावली एवं संयुक्त अक्षरों का मानक देवनागरी मूल्यांकन।'
  },
  {
    id: 'dc-hin-4',
    passageId: 'hin-free-04',
    title: 'उत्तर प्रदेश में जनहितकारी योजनाएं एवं प्रशासनिक दक्षता',
    language: 'hindi',
    examId: 'upsssc',
    examName: 'UPSSSC कनिष्ठ सहायक',
    durationSeconds: 300,
    targetWpm: 25,
    category: 'प्रशासनिक निबंध',
    description: 'यूपीएसएसएससी 25 शब्द प्रति मिनट कटऑफ के लिए मानक गद्यांश।'
  },
  {
    id: 'dc-hin-5',
    passageId: 'hin-free-05',
    title: 'भारतीय रेल परिचालन एवं यात्री सुरक्षा प्रणाली',
    language: 'hindi',
    examId: 'rrb-ntpc',
    examName: 'RRB NTPC Hindi Skill',
    durationSeconds: 300,
    targetWpm: 25,
    category: 'रेलवे परिचालन',
    description: 'रेलवे कौशल परीक्षा के लिए पूर्ण विराम एवं संयुक्त वर्ण अभ्यास।'
  },
  {
    id: 'dc-hin-6',
    passageId: 'syl-ssc-hin-01',
    title: 'संसदीय लोकतंत्र एवं प्रशासनिक ढांचा',
    language: 'hindi',
    examId: 'ssc-chsl',
    examName: 'SSC CHSL Hindi',
    durationSeconds: 300,
    targetWpm: 30,
    category: 'संसदीय कार्य',
    description: 'केंद्रीय भर्ती परीक्षा हेतु 30 शब्द प्रति मिनट गति संवर्धन अभ्यास।'
  },
  {
    id: 'dc-hin-7',
    passageId: 'syl-rrb-hin-01',
    title: 'रेलवे सिग्नल एवं दूरसंचार प्रणाली',
    language: 'hindi',
    examId: 'rrb-ntpc',
    examName: 'RRB NTPC Hindi',
    durationSeconds: 300,
    targetWpm: 25,
    category: 'तकनीकी शब्दावली',
    description: 'रेलवे तकनीकी शब्दावली और अर्ध गलतियों से बचने का केंद्रित सेट।'
  }
];

export function getTodayDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() - 1);
  return getTodayDateString(d);
}

export function getDaysDifference(dateStrA: string, dateStrB: string): number {
  const parse = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / (1000 * 60 * 60 * 24));
  };
  return Math.abs(parse(dateStrA) - parse(dateStrB));
}

export interface DailyFreePassageCandidate {
  id: string;
  title: string;
  language: Language;
  examId?: ExamId;
  targetExams?: ExamId[];
  category: string;
  domain?: string;
  wordCount: number;
  isPro?: boolean;
  contentLanguage?: string;
  /** Exam qualifying speed for this passage language (simulator target). */
  targetWpm?: number;
}

/** Whole days since epoch for a YYYY-MM-DD date (UTC, timezone-safe). */
export function getDayNumber(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return 0;
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / (1000 * 60 * 60 * 24));
}

/**
 * Aaj ka free passage: deterministic date-based pick from the FULL free
 * (non-Pro) pool for the language, so the daily passage keeps rotating
 * through every free passage instead of repeating a 7-item list weekly.
 * Consecutive days always differ until the whole pool has cycled.
 * When examId is given, passages tagged for that exam are preferred.
 */
export function getDailyFreePassage<T extends DailyFreePassageCandidate>(
  passages: readonly T[],
  language: Language,
  dateStr: string = getTodayDateString(),
  examId?: ExamId,
  maxWords?: number,
  minWords?: number
): T | null {
  // Date-lock: pinned schedule wala passage hi milega, library badle to
  // bhi date ka daily passage nahi badlega. Pin sirf in chaar series ke
  // liye hai; baaki picks purane deterministic algorithm se chalte hain.
  const pinnedSeries =
    !examId && maxWords === 650 && !minWords
      ? language
      : examId === 'cpct' && language === 'english' && maxWords === 750 && minWords === 600
        ? 'cpctEnglish'
        : examId === 'cpct' && language === 'hindi' && maxWords === 500 && minWords === 400
          ? 'cpctHindi'
          : null;
  if (pinnedSeries) {
    const offset = getDayNumber(dateStr) - getDayNumber(DAILY_SCHEDULE_START);
    const pinnedId = DAILY_PINNED_PASSAGES[pinnedSeries][offset];
    if (pinnedId) {
      const pinned = passages.find((p) => p.id === pinnedId && p.language === language && !p.isPro && matchesDailyLanguage(p, language));
      if (pinned) return pinned;
    }
  }
  let freePool = passages.filter((p) => p.language === language && !p.isPro && matchesDailyLanguage(p, language));
  if (maxWords || minWords) {
    // Sized pool (e.g. CPCT 15-min exact: English 600-750, Hindi 400-500).
    // Prefer exam-tagged passages inside the size band; fall back to any
    // free passage in band, then to the full pool if the band is empty.
    const inBand = (p: T) =>
      (!maxWords || p.wordCount <= maxWords) && (!minWords || p.wordCount >= minWords);
    const examSized = examId
      ? freePool.filter((p) => inBand(p) && (p.examId === examId || p.targetExams?.includes(examId)))
      : [];
    const sized = freePool.filter(inBand);
    if (examSized.length > 0) freePool = examSized;
    else if (sized.length >= 7 || (minWords && sized.length > 0)) freePool = sized;
  }
  if (freePool.length === 0) return null;
  const examPool = examId
    ? freePool.filter((p) => p.examId === examId || p.targetExams?.includes(examId))
    : [];
  const pool = (examPool.length > 0 ? examPool : freePool)
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id));
  const day = getDayNumber(dateStr);
  return pool[((day % pool.length) + pool.length) % pool.length];
}

function toDailyScheduleItem(
  passage: DailyFreePassageCandidate,
  dateStr: string
): DailyChallengeScheduleItem {
  const examId = passage.examId || passage.targetExams?.[0] || 'cpct';
  return {
    id: `dc-${passage.language === 'hindi' ? 'hin' : 'eng'}-${dateStr}-${passage.id}`,
    passageId: passage.id,
    title: passage.title,
    language: passage.language,
    examId,
    examName: passage.domain || passage.category,
    durationSeconds: 300,
    // Daily card target = simulator target (exam qualifying speed),
    // fixed 30/20 se mismatch hota tha jab passage kisi aur exam ka ho.
    targetWpm: passage.targetWpm || (passage.language === 'hindi' ? 20 : 30),
    category: passage.category,
    description: `Aaj ka free passage (${passage.wordCount} words, ${passage.category}). No login needed - roz ek naya free passage, poori free library se date ke hisaab se chuna gaya.`
  };
}

export function getDailyChallengeSeed(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return 0;
  }
  const [year, month, day] = parts;
  return Math.abs((year * 372 + month * 31 + day) >>> 0);
}

export function getDailyChallenge(
  dateStr: string = getTodayDateString(),
  passages?: readonly DailyFreePassageCandidate[]
): {
  dateStr: string;
  formattedDate: string;
  english: DailyChallengeScheduleItem;
  hindi: DailyChallengeScheduleItem;
} {
  const seed = getDailyChallengeSeed(dateStr);
  const engIdx = seed % ENGLISH_DAILY_ROTATION.length;
  const hinIdx = seed % HINDI_DAILY_ROTATION.length;

  // With the passage library available, today's free passage rotates
  // through every free passage; without it, fall back to the fixed list.
  // 5-minute daily drill: skip marathon-length passages when enough sized ones exist.
  const dailyEnglish = passages ? getDailyFreePassage(passages, 'english', dateStr, undefined, 650) : null;
  const dailyHindi = passages ? getDailyFreePassage(passages, 'hindi', dateStr, undefined, 650) : null;

  const parts = dateStr.split('-').map(Number);
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  const formattedDate = dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return {
    dateStr,
    formattedDate,
    english: dailyEnglish ? toDailyScheduleItem(dailyEnglish, dateStr) : ENGLISH_DAILY_ROTATION[engIdx],
    hindi: dailyHindi ? toDailyScheduleItem(dailyHindi, dateStr) : HINDI_DAILY_ROTATION[hinIdx]
  };
}

export function computeNextStreak(params: {
  currentStreak: number;
  lastCompletedDate: string | null;
  completionDate: string;
}): { newStreak: number; streakIncremented: boolean } {
  const { currentStreak, lastCompletedDate, completionDate } = params;

  if (!lastCompletedDate) {
    return { newStreak: 1, streakIncremented: true };
  }

  if (lastCompletedDate === completionDate) {
    return { newStreak: Math.max(1, currentStreak), streakIncremented: false };
  }

  const yesterday = getYesterdayDateString(completionDate);
  if (lastCompletedDate === yesterday) {
    return { newStreak: currentStreak + 1, streakIncremented: true };
  }

  // Streak broken: more than 1 day gap
  return { newStreak: 1, streakIncremented: true };
}

export const DAILY_COMPETITION_SESSION_KEY = 'tw_daily_competition_context';

export interface PersistedDailyCompetition {
  context: DailyChallengeContext;
  layout: HindiKeyboardLayout;
}

/** Daily Competition refresh restore: same-tab session me context rakho. */
export function serializeDailyCompetition(context: DailyChallengeContext, layout: HindiKeyboardLayout): string {
  return JSON.stringify({ context, layout });
}

export function parseDailyCompetition(raw: string | null, todayStr: string): PersistedDailyCompetition | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedDailyCompetition>;
    const c = parsed.context;
    if (!c || c.date !== todayStr) return null;
    if (!c.challengeId || !c.passageId || !c.examId) return null;
    if (c.language !== 'english' && c.language !== 'hindi') return null;
    if (!Number.isFinite(c.durationSeconds) || c.durationSeconds <= 0) return null;
    if (!Number.isFinite(c.targetWpm) || c.targetWpm <= 0) return null;
    const layout =
      parsed.layout === 'remington_cbi' || parsed.layout === 'inscript' || parsed.layout === 'krutidev'
        ? parsed.layout
        : 'remington_gail';
    return { context: c, layout };
  } catch { return null; }
}
