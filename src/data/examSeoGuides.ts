import { ExamId } from '../types';

export interface ExamGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ExamDetailedGuide {
  sections: ExamGuideSection[];
}

export const EXAM_DETAILED_GUIDES: Partial<Record<ExamId, ExamDetailedGuide>> = {
  cpct: {
    sections: [
      {
        heading: 'MP CPCT Exam Structure & Qualifying Speed Targets',
        paragraphs: [
          'The Madhya Pradesh Computer Proficiency Certification Test (MP CPCT), conducted by MAP_IT on behalf of the Government of Madhya Pradesh, evaluates candidates across two independent segments: a 75-minute Computer Proficiency MCQ paper (75 marks, minimum 50% required to qualify) and two separate 15-minute typing skill tests for English and Hindi.',
          'To earn a qualifying scorecard for Assistant Grade-3 (AG-3), Data Entry Operator (DEO), Steno-Typist, and ministerial postings across MP government departments, candidates must clear the English typing test at a minimum of 30 Net WPM and/or the Hindi typing test at a minimum of 20 Net WPM depending on the specific recruitment notification.'
        ],
        bullets: [
          'English Typing Target: Minimum 30 NWPM (450 correct words over the full 15 minutes) on standard QWERTY keyboard.',
          'Hindi Typing Target: Minimum 20 NWPM (300 correct words over the full 15 minutes) in Mangal Unicode using either Remington GAIL or InScript layout.',
          'Pre-Test Mock Window: MAP_IT exam centers provide a 10-minute trial typing session before the official clock starts so candidates can verify keyboard keys and layout selection.',
          'Scorecard Scaled Score (no letter grades): English 30–40 NWPM = 50%, 41–50 = 60%, 51–60 = 70%, 61–70 = 80%, 71–80 = 90%, 81+ = 100%; Hindi 20–25 NWPM = 50%, 26–30 = 60%, 31–35 = 70%, 36–40 = 80%, 41–50 = 90%, 51+ = 100%. Below 30 NWPM (English) / 20 NWPM (Hindi) the module is Not Qualified; the scorecard is valid for 7 years.'
        ]
      },
      {
        heading: 'How MP CPCT Typing Scoring Works (Official NWPM Formula)',
        paragraphs: [
          'MP CPCT counts whole words, not characters: typed text is split on spaces and each word is compared with the passage word in the same position. Only exactly matching words are correct. Gross Words = correct + incorrect words, Net Words = correct words only, and both speeds divide by the time actually taken (start to final submission), so finishing the passage and submitting early is scored over the elapsed time, not the full 15 minutes. There are no half mistakes and no separate accuracy or error-percentage cutoff — a wrong word simply earns no net speed.',
          'Worked Example: Suppose a candidate types 540 words in the 15-minute English test and 525 of them match the passage exactly. GWPM = 540 ÷ 15 = 36, NWPM = 525 ÷ 15 = 35, accuracy = 35 x 100 ÷ 36 = 97.2% (reference only). 35 NWPM falls in the English 30–40 bracket, so the scaled score is 50% — Qualified. The same 35 NWPM in Hindi would be the 70% bracket (31–35), because the scaled brackets differ per language. Backspace is enabled in the official software, so fixing a typo before moving on protects NWPM.'
        ],
        bullets: [
          'Gross Speed Formula: GWPM = (Correct Words + Incorrect Words) ÷ Time Taken in Minutes.',
          'Net Speed Formula: NWPM = Correct Words ÷ Time Taken in Minutes. Only NWPM goes on the scorecard.',
          'Accuracy Formula: Accuracy % = NWPM x 100 ÷ GWPM. It is reference information only; CPCT sets no minimum accuracy or maximum error % — qualification is NWPM alone.',
          'Word Matching: Case, punctuation and matra differences make a word incorrect; a skipped or extra word shifts every following word comparison, so steady accuracy beats raw speed.',
          'Preparation Margin: Aim for 35–40 NWPM in English and 25–30 NWPM in Hindi in practice so an exam-day drop still clears the 30 / 20 NWPM qualifying speeds.'
        ]
      }
    ]
  },

  'rrb-ntpc': {
    sections: [
      {
        heading: 'RRB NTPC Typing Skill Test Rules, Speed & Language Targets',
        paragraphs: [
          'The Railway Recruitment Board (RRB) NTPC Typing Skill Test (TST) is a mandatory qualifying stage for clerical posts including Junior Clerk cum Typist, Accounts Clerk cum Typist, Senior Clerk cum Typist, and Time Keeper across Indian Railways zones. Candidates must choose either English or Hindi medium before the test begins and type continuously for 10 minutes without editing aids or spell-check.',
          'Because RRB NTPC evaluates typing speed strictly over the full 10-minute duration, candidates must type at least 300 words (1,500 keystrokes) in English or 250 words (1,250 keystrokes) in Hindi just to reach the minimum gross output threshold before error penalties are calculated. Finishing early and stopping reduces net speed; if you reach the end of the passage before time expires, restart from the beginning after pressing Space.'
        ],
        bullets: [
          'English Qualifying Cutoff: Minimum 30 Net WPM in 10 minutes (minimum 1,500 net keystrokes).',
          'Hindi Qualifying Cutoff: Minimum 25 Net WPM in 10 minutes (minimum 1,250 net keystrokes) using Mangal Unicode (Remington GAIL or InScript layout).',
          'Full Mistakes: Omission of a word or figure, substitution of a wrong word, or addition of an extra word not in the master passage counts as 1 Full Mistake.',
          'Half Mistakes: Spacing errors, wrong capitalization, punctuation slips, and transposition/spelling mismatches count as 0.5 Half Mistakes.'
        ]
      },
      {
        heading: 'Official RRB NTPC 5% Free Allowance & 10x Penalty Formula',
        paragraphs: [
          'Unlike standard typing tests that subtract 1 word per mistake, RRB NTPC uses a strict 5% error-tolerance formula with a severe 10-word penalty for every mistake exceeding that threshold. Up to 5% of total words typed are ignored completely as free permissible mistakes. Every single mistake beyond 5% is multiplied by 10 and subtracted directly from your gross words typed.',
          'Worked Example: Suppose a candidate types 1,800 characters (360 gross words = 36 Gross WPM) in 10 minutes. The 5% free allowance is 360 × 0.05 = 18 mistakes. If the candidate makes 15 total mistakes, excess mistakes = 0, so Net Speed remains 36.0 Net WPM (Qualified). However, if the same candidate makes 24 total mistakes, excess mistakes = 24 − 18 = 6, triggering a penalty of 6 × 10 = 60 words deducted. Net Words drop to 360 − 60 = 300 words, leaving exactly 30.0 Net WPM. Making just 1 more mistake (25 total) drops Net Speed to 29.0 WPM — resulting in disqualification despite typing at 36 Gross WPM.'
        ],
        bullets: [
          'Permissible Free Mistakes: 5% of Total Typed Words (Gross Words × 0.05).',
          'Penalty Mistakes: Max(0, Total Mistakes − Free Mistakes).',
          'Official Net WPM Formula: (Gross Words − (Penalty Mistakes × 10)) ÷ 10 Minutes.',
          'Preparation Strategy: Keep accuracy above 95% at 34–38 Gross WPM so your mistakes stay strictly inside the 5% free zone with zero 10x deductions.'
        ]
      }
    ]
  },

  'ssc-chsl': {
    sections: [
      {
        heading: 'SSC CHSL Typing Test Rules, KDPH Targets & Category Cutoffs',
        paragraphs: [
          'The Staff Selection Commission Combined Higher Secondary Level (SSC CHSL) Tier-II Skill Test / Typing Test is compulsory for Lower Division Clerk (LDC), Junior Secretariat Assistant (JSA), and Data Entry Operator (DEO) posts across Central Government ministries. The test runs for 10 continuous minutes (15 minutes for eligible PwD/VH candidates with scribe) on computerized examination terminals displaying the master passage on screen.',
          'SSC evaluates both typing volume (measured in Words Per Minute and Key Depressions Per Hour) and error percentage against the total master text. Candidates who opt for English must achieve 35 WPM (1,750 key depressions in 10 minutes = 10,500 KDPH), while Hindi candidates must achieve 30 WPM (1,500 key depressions in 10 minutes = 9,000 KDPH).'
        ],
        bullets: [
          'English Medium Target: 35 WPM = 1,750 key depressions in 10 minutes (10,500 KDPH).',
          'Hindi Medium Target: 30 WPM = 1,500 key depressions in 10 minutes (9,000 KDPH) on Mangal Unicode.',
          'Error Percentage Ceiling: Maximum 7% mistakes for Unreserved (UR) category and up to 10% for OBC, EWS, SC, ST, ESM, and PwD categories.',
          'Backspace Policy: Backspace is allowed to correct typing slips while typing; it carries no direct negative mark, though excessive backspacing costs time.'
        ]
      },
      {
        heading: 'How SSC CHSL Full Mistakes, Half Mistakes & Error % Are Calculated',
        paragraphs: [
          'Under official SSC evaluation guidelines, every deviation from the master passage is categorized as either a Full Mistake (1.0) or a Half Mistake (0.5). Omitting a word, substituting a wrong word, or adding an extra word counts as 1 Full Mistake. Spacing errors (missing or extra spaces), wrong capitalization, punctuation slips, and spelling errors count as 0.5 Half Mistakes.',
          'Worked Example: On a 1,750-keystroke English passage (350 standard words), suppose a candidate commits 8 Full Mistakes and 14 Half Mistakes. Total Weighted Mistakes = 8 + (14 × 0.5) = 15 mistakes. Mistake Percentage = (15 ÷ 350) × 100 = 4.29%, which clears the 7% UR error ceiling comfortably. Skipping an entire 12-word line immediately creates 12 Full Mistakes (3.43% error), so maintaining steady eye tracking on the highlighted reference line is critical.'
        ],
        bullets: [
          'Total Weighted Mistakes = Full Mistakes + (Half Mistakes × 0.5).',
          'Error Percentage = (Total Weighted Mistakes ÷ Total Target Words) × 100.',
          'KDPH Formula = (Total Key Depressions ÷ 10 Minutes) × 60.',
          'Practice Benchmark: Train consistently at 38–42 WPM with 96%+ accuracy to absorb exam-hall keyboard stiffness.'
        ]
      }
    ]
  },

  'ssc-cgl-dest': {
    sections: [
      {
        heading: 'SSC CGL DEST Rules: 2,000 Key Depressions & Post-Wise Error Limits',
        paragraphs: [
          'The SSC Combined Graduate Level Data Entry Speed Test (DEST) is a mandatory Tier-II Module-II qualifying test for posts such as Tax Assistant (CBDT & CBIC), Executive Assistant, Inspector of Posts, and Senior Secretariat Assistant. Unlike the 10-minute SSC CHSL test, SSC CGL DEST runs for 15 minutes and requires typing a master English passage of approximately 2,000 key depressions (about 400 standard 5-character words).',
          'While 2,000 key depressions in 15 minutes equals 8,000 Key Depressions Per Hour (roughly 26.7 to 27 WPM), candidates fail DEST primarily because of accuracy ceilings rather than speed. Depending on the post notification and category, SSC enforces stricter error cutoffs — typically 5% for Unreserved candidates on Tax Assistant / CPT-designated posts and 7% to 10% for reserved categories.'
        ],
        bullets: [
          'Duration & Medium: 15 Minutes continuous session, strictly in English (standard QWERTY keyboard).',
          'Speed Benchmark: 2,000 key depressions in 15 minutes (8,000 KDPH / ~27 WPM).',
          'Permissible Error Cutoff: Typically 5% maximum error percentage for UR (higher posts / Tax Assistant) and 7%–10% for OBC/EWS/SC/ST as notified per cycle.',
          'Completion Priority: Always finish typing all ~2,000 keystrokes; every untyped word at the end of the passage counts as an omitted Full Mistake.'
        ]
      },
      {
        heading: 'SSC CGL DEST Error Calculation & Worked 2,000-Stroke Example',
        paragraphs: [
          'SSC evaluates CGL DEST transcripts using the official Full Mistake (1.0) and Half Mistake (0.5) framework. Omitted words, substituted words, and extra inserted words count as Full Mistakes; punctuation errors, capitalization slips, double spaces, and minor spelling errors count as Half Mistakes.',
          'Worked Example: In a 2,000-keystroke passage (400 words), a 5% error ceiling allows at most 20 weighted mistakes (400 × 0.05 = 20). If a candidate types 1,920 keystrokes (leaving 16 words untyped at the end) and makes 6 half mistakes earlier, total errors = 16 Full + 3.0 = 19 mistakes (4.75% — barely qualifying). Finishing all 2,000 key depressions in 12–13 minutes leaves 2 minutes to calmly proofread figures, hyphens, and capitalization so your error ratio stays under 2%.'
        ],
        bullets: [
          'Full Mistakes (1.0): Word omission, word substitution, extra word addition, or uncompleted passage words.',
          'Half Mistakes (0.5): Spacing errors, capitalization mistakes, punctuation mismatches, and spelling errors.',
          'Error Formula: ((Full Mistakes + 0.5 × Half Mistakes) ÷ Total Passage Words) × 100.',
          'Optimal Exam Pacing: Type smoothly at 32–35 WPM to finish 2,000 key depressions in ~12 minutes with time to verify punctuation.'
        ]
      }
    ]
  },

  'ssc-selection-post': {
    sections: [
      {
        heading: 'SSC Selection Post Skill Test Rules & Qualifying Speed Criteria',
        paragraphs: [
          'SSC Selection Post Phase examinations recruit for specialized ministerial and technical cadres — including Data Entry Operator (DEO Grade A/B), Junior Computer Assistant, and Clerk-cum-Typist — across central laboratories, ministries, and subordinate offices. Candidates shortlisted from the Computer Based Examination (CBE) must clear the post-specific typing or data entry skill test on computer terminals.',
          'Standard clerical Selection Posts follow the SSC 10-minute typing benchmark of 35 WPM in English (1,750 key depressions / 10,500 KDPH) or 30 WPM in Hindi (1,500 key depressions / 9,000 KDPH on Mangal Unicode), whereas DEO posts may require 8,000 or 15,000 KDPH depending on the specific Post Code annexure.'
        ],
        bullets: [
          'Standard Typing Cutoff: English 35 WPM (10,500 KDPH) or Hindi 30 WPM (9,000 KDPH) over 10 minutes.',
          'Error Percentage Limits: Maximum 7% mistakes for UR candidates and up to 10% for reserved categories unless specified stricter for DEO posts.',
          'Scoring Method: Official SSC Full Mistake (1.0) and Half Mistake (0.5) evaluation against the master passage length.',
          'Verification Tip: Confirm whether your specific Post Code requires standard typing (10 min) or a 15-minute DEST (8,000 KDPH) in the regional SSC annexure.'
        ]
      }
    ]
  },

  'ssc-steno': {
    sections: [
      {
        heading: 'SSC Stenographer Grade C & D Transcription Rules & Error Ceilings',
        paragraphs: [
          'The SSC Stenographer Grade C and Grade D Skill Test evaluates candidates in two consecutive stages: a 10-minute shorthand dictation followed by timed computer transcription. Grade C candidates take dictation at 100 WPM (1,000 words total), while Grade D candidates take dictation at 80 WPM (800 words total).',
          'During computer transcription, clean keyboard speed and high accuracy directly determine whether you finish proofreading before the timer closes. Grade D English candidates receive 50 minutes (Hindi: 65 minutes), and Grade C English candidates receive 40 minutes (Hindi: 55 minutes). Strict maximum error thresholds apply: 5% for Grade C UR (7% reserved) and 7% for Grade D UR (10% reserved).'
        ],
        bullets: [
          'Grade C Dictation & Transcription: 100 WPM for 10 minutes (1,000 words) transcribed in 40 mins (English) or 55 mins (Hindi).',
          'Grade D Dictation & Transcription: 80 WPM for 10 minutes (800 words) transcribed in 50 mins (English) or 65 mins (Hindi).',
          'Error Ceiling: Maximum 5% mistakes for Grade C UR and 7% for Grade D UR; exceeding the percentage ceiling results in disqualification.',
          'Scoring Rules: Word omissions, substitutions, and wrong tense/plural forms count as Full Mistakes; spelling, capitalization, and punctuation slips count as Half Mistakes.'
        ]
      }
    ]
  }
};

export interface LeaderboardGuideData {
  heading: string;
  intro: string;
  formulaBullets: string[];
  policyParagraph: string;
}

export const LEADERBOARD_SCORING_GUIDE: LeaderboardGuideData = {
  heading: 'How Typing Speed Rankings, WPM Formulas & Exam Benchmarks Work',
  intro:
    'The Typing Wallah Aspirants Leaderboard ranks completed English (QWERTY) and Hindi (Mangal Unicode — Remington GAIL and InScript) tests by Net WPM first, with Accuracy Percentage as the tie-breaker. Understanding how Net WPM, Gross WPM, and mistake penalties are calculated helps you benchmark your practice directly against real government examination cutoffs.',
  formulaBullets: [
    'Gross WPM = (Total Characters Typed ÷ 5) ÷ Test Duration in Minutes. Following Indian recruitment board standards, every 5 key depressions (including spaces) equal 1 standard word.',
    'Net WPM = Gross WPM minus exam-specific error penalties. In standard exam mode, mistakes deduct directly from net speed; in RRB NTPC exam mode, up to 5% errors are ignored free while every excess mistake deducts 10 words.',
    'KDPH (Key Depressions Per Hour) = (Total Key Depressions ÷ Test Minutes) × 60 — used to track SSC CHSL (10,500 KDPH) and SSC CGL DEST (8,000 KDPH / 2,000 keystrokes in 15 minutes).',
    'Accuracy % = (Correct Characters ÷ Total Typed Characters) × 100. Maintaining 95%+ accuracy prevents 10x penalty drops in RRB NTPC and keeps you inside the 3%–7% ceiling for Supreme Court JCA, High Courts, and SSC exams.',
    'Fair Scoring Safeguards: Early submissions calculate Net WPM over the full selected test duration (so finishing early never inflates scores), copy-paste is blocked across all test modes, and unrealistic bot speeds (>250 WPM) are filtered out.'
  ],
  policyParagraph:
    'Guest typing tests are saved locally in your browser so you can track personal bests across exams immediately without signing up. When you sign in to a free Typing Wallah account, completed results sync to your personal Candidate Dashboard for long-term progress tracking across English and Hindi mock sessions.'
};
