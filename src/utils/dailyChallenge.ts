import { ExamId, Language } from '../types';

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

export function getDailyChallengeSeed(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return 0;
  }
  const [year, month, day] = parts;
  return Math.abs((year * 372 + month * 31 + day) >>> 0);
}

export function getDailyChallenge(dateStr: string = getTodayDateString()): {
  dateStr: string;
  formattedDate: string;
  english: DailyChallengeScheduleItem;
  hindi: DailyChallengeScheduleItem;
} {
  const seed = getDailyChallengeSeed(dateStr);
  const engIdx = seed % ENGLISH_DAILY_ROTATION.length;
  const hinIdx = seed % HINDI_DAILY_ROTATION.length;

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
    english: ENGLISH_DAILY_ROTATION[engIdx],
    hindi: HINDI_DAILY_ROTATION[hinIdx]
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
