import { ExamId } from '../types';

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface ExamSpeedBenchmarkRow {
  examId: ExamId;
  examName: string;
  durationLabel: string;
  englishTarget: string;
  hindiTarget: string;
  errorRule: string;
}

export interface FingerHomeRowGuideItem {
  finger: string;
  homeKey: string;
  primaryKeys: string;
  role: string;
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    question: 'Which Hindi keyboard layout should I use for MP CPCT and SSC exams?',
    answer:
      'MP CPCT officially permits both InScript and Remington GAIL on Mangal Unicode font, and Typing Wallah supports both layouts in-browser. Choose Remington GAIL if you prefer the traditional Hindi typewriter layout, or InScript if you are learning Devanagari typing afresh.'
  },
  {
    question: 'How does Typing Wallah calculate Net WPM?',
    answer:
      'Following standard recruitment norms (5 characters = 1 word), Gross WPM = (Total characters typed ÷ 5) ÷ Time in minutes. Net WPM deducts exam-specific mistake penalties, such as 1 word per mistake or the RRB NTPC formula where mistakes exceeding 5% carry a 10-word deduction.'
  },
  {
    question: 'Is backspace allowed in actual government typing skill tests?',
    answer:
      'In most computer-based examinations (such as MP CPCT, SSC CHSL, SSC CGL DEST, and UPSSSC), backspace is enabled within the active passage. You can also enable Strict Backspace Lock in Exam Settings to practice under stricter judicial hall rules.'
  },
  {
    question: 'What is the DEST 2,000 key depressions requirement in SSC CGL?',
    answer:
      'In SSC CGL DEST, candidates must type 2,000 key depressions within 15 minutes (equivalent to 8,000 KDPH or roughly 27 WPM) while staying within the post-specific permissible error ceiling (typically 5% to 7%).'
  }
];

export const TYPING_TEST_FAQS: SeoFaqItem[] = [
  {
    question: 'How is Net WPM different from Gross WPM in government typing tests?',
    answer:
      'Gross WPM measures raw typing volume using the standard formula (Total Characters Typed ÷ 5) ÷ Duration in Minutes. Net WPM subtracts mistake penalties from your gross output so that omitted words, substitutions, and spelling errors directly reduce your qualifying speed.'
  },
  {
    question: 'What is KDPH (Key Depressions Per Hour) and how is it calculated?',
    answer:
      'KDPH estimates how many keystrokes you would record in 60 minutes at your current pace: (Total Key Depressions ÷ Test Minutes) × 60. For example, SSC CHSL English requires 35 WPM (1,750 key depressions in 10 minutes = 10,500 KDPH), while SSC CGL DEST requires 2,000 key depressions in 15 minutes (8,000 KDPH).'
  },
  {
    question: 'What counts as a Full Mistake versus a Half Mistake?',
    answer:
      'Under standard SSC evaluation guidelines, omitting a word, substituting a wrong word, or adding an extra word counts as 1 Full Mistake. Spacing errors, wrong capitalization, punctuation slips, and spelling/character mismatches count as 0.5 (Half) Mistakes.'
  },
  {
    question: 'Can I switch between Practice Mode and Official Exam Mode on this simulator?',
    answer:
      'Yes. Use the mode toggle in the simulator toolbar to switch between Practice Mode (live word highlights and immediate feedback) and Exam Mode (strict countdown timer, configurable backspace behavior, and exam-specific penalty calculation for 1, 3, 5, 10, or 15-minute durations).'
  },
  {
    question: 'Do I need to install Hindi fonts or keyboard drivers to take a Hindi typing test?',
    answer:
      'No extra software is required. Typing Wallah includes a built-in QWERTY-to-Mangal Unicode engine supporting both Remington GAIL and InScript layouts directly inside your desktop browser.'
  }
];

export const SPEED_TEST_FAQS: SeoFaqItem[] = [
  {
    question: 'How can I test my typing speed for free?',
    answer:
      'Choose 15, 30 or 60 seconds on this page and start typing. Your WPM and accuracy appear instantly, free and without an account.'
  },
  {
    question: 'What is a good typing speed for a government job?',
    answer:
      'Many government clerical typing tests ask for about 30 to 40 WPM, but the exact speed, duration and error rule differ by exam and post. TypingWallah has exam-pattern simulators for 142 exams across 42 countries — always confirm the current requirement in the official vacancy notice.'
  },
  {
    question: 'Is a 15-second typing test accurate?',
    answer:
      'A 15-second test is a quick snapshot and usually reads higher than a 1-minute test. For a reliable score, use 60 seconds.'
  },
  {
    question: 'How do I improve my typing accuracy?',
    answer:
      'Slow down until you can type with 95% or higher accuracy, then build speed. The weak-key drill on this page targets your most-missed keys.'
  }
];

export const GROSS_NET_WPM_EXAMPLE =
  'Worked example: in 60 seconds you type 300 characters and 270 of them are correct. Gross WPM counts everything typed: (300 \u00f7 5) \u00f7 1 minute = 60 WPM. Net WPM counts only correct characters: (270 \u00f7 5) \u00f7 1 minute = 54 WPM, at 90% accuracy. That 6 WPM gap is why accuracy matters as much as raw speed — this speed test reports the net figure, so errors lower your score directly.';

export const HINDI_TYPING_FAQS: SeoFaqItem[] = [
  {
    question: 'What is the difference between Mangal Remington GAIL and Mangal InScript?',
    answer:
      'Both layouts output standard Mangal Unicode Devanagari text. Remington GAIL mirrors traditional mechanical Hindi typewriter key positions (for example, d = क, k = ा, f = ि, h = ी, = = ्), whereas InScript follows the BIS IS 13194 phonetic layout with vowels and matras on the left hand and consonants on the right hand (d = ्, k = क, l = त, e = ा).'
  },
  {
    question: 'Which Hindi typing speed is required for MP CPCT, UPSSSC, and BSSC exams?',
    answer:
      'MP CPCT requires a minimum of 20 Net WPM in a 15-minute Hindi test. UPSSSC Junior Assistant requires 25 WPM in a 5-minute Hindi test alongside 30 WPM in English. Bihar BSSC Clerk and Patna High Court require 30 WPM in a 10-minute Hindi test.'
  },
  {
    question: 'How are half letters and conjunct characters typed in Mangal Unicode?',
    answer:
      'In InScript, type the consonant followed by the Halant key (d = ्) and then the next consonant to form conjuncts cleanly. In Remington GAIL, you can use dedicated half-character Shift keys (such as Shift+d = क्, Shift+e = म्) or the Halant key (= = ्).'
  },
  {
    question: 'How does Typing Wallah handle Hindi matras and Unicode normalization during scoring?',
    answer:
      'The scoring engine applies Unicode NFC normalization and Devanagari grapheme cluster comparison so base consonants combined with matras, anusvara, and halant conjuncts are evaluated accurately without penalizing valid Unicode composition.'
  }
];

export const ENGLISH_TYPING_FAQS: SeoFaqItem[] = [
  {
    question: 'What English typing speed is required for SSC CHSL and SSC CGL DEST?',
    answer:
      'SSC CHSL requires 35 WPM in English over 10 minutes (approximately 1,750 key depressions or 10,500 KDPH) with up to 7% errors allowed for UR candidates. SSC CGL DEST requires 2,000 key depressions in 15 minutes (8,000 KDPH, roughly 27 WPM) with a 5% to 7% error ceiling depending on post and category.'
  },
  {
    question: 'How does the RRB NTPC 10x mistake penalty formula work?',
    answer:
      'In the RRB NTPC 10-minute Typing Skill Test (30 WPM English qualifying speed), up to 5% of total typed words are ignored as permissible mistakes. Every mistake exceeding that 5% threshold deducts 10 words from your gross word count before dividing by 10 minutes.'
  },
  {
    question: 'How are marks awarded in Delhi Police Head Constable Ministerial (HCM) typing?',
    answer:
      'Unlike purely qualifying typing tests, Delhi Police HCM awards up to 25 merit marks based on your 10-minute Net WPM bracket: 30 WPM earns 10 marks, 35 WPM earns 12 marks, 40 WPM earns 15 marks, 45 WPM earns 18 marks, and 50+ WPM earns the full 25 marks.'
  },
  {
    question: 'What accuracy percentage should I target for Supreme Court JCA and High Court exams?',
    answer:
      'Supreme Court JCA enforces a strict maximum 3% error ceiling at 35 WPM (97%+ accuracy). Patna High Court requires 40 WPM with at least 90% accuracy (95% for UR). Practicing steady rhythm over rushed bursts prevents line-skipping full mistakes.'
  }
];

export const TOUCH_TYPING_FAQS: SeoFaqItem[] = [
  {
    question: 'How many levels and lessons are included in the Typing Wallah Touch Typing Course?',
    answer:
      'The structured curriculum includes 11 progressive levels covering 92 guided lessons — starting from Level 1 Home Row (Lessons 1–14) through Top Row, Bottom Row, Shift/Capitals, Numbers, Special Keys, Sentences, Speed Training (20–50 WPM), and Level 11 Official Government Exam Preparation (Lessons 85–92).'
  },
  {
    question: 'Where should I place my fingers on the home row before typing?',
    answer:
      'Rest your left hand on A (pinky), S (ring), D (middle), and F (index), and your right hand on J (index), K (middle), L (ring), and ; (pinky). Use the raised tactile bumps on F and J to anchor both index fingers without looking down, and press the Spacebar with your thumb.'
  },
  {
    question: 'How long does it take to reach 35 WPM with 10-finger touch typing?',
    answer:
      'Most beginners who practice 30 to 45 minutes daily with strict accuracy (90%+ before accelerating) learn full keyboard muscle memory in 2 to 3 weeks and steadily progress from 20 WPM to 35–45+ WPM within 4 to 8 weeks.'
  },
  {
    question: 'Can I practice Hindi touch typing finger placement as well?',
    answer:
      'Yes. Switch to the Free Layout & Hindi Guide tab at the top of this page to view color-coded finger zones and interactive drills for both English QWERTY and Hindi Mangal (Remington GAIL and InScript) layouts.'
  }
];

export const BLOG_HUB_FAQS: SeoFaqItem[] = [
  {
    question: 'Which typing exam topics are covered in Typing Wallah preparation guides?',
    answer:
      'Our editorial guides cover official exam scoring formulas (including SSC Full and Half mistake rules and CGL DEST 2,000 key depressions), Hindi Mangal Remington GAIL vs. InScript keyboard selection, MP CPCT scorecard structure, and backspace pacing tactics.'
  },
  {
    question: 'Does pressing backspace directly deduct marks in SSC or MP CPCT typing exams?',
    answer:
      'No. In SSC CHSL, SSC CGL DEST, MP CPCT, and UPSSSC, pressing backspace does not carry a direct negative mark penalty. However, excessive backspacing consumes valuable seconds, which lowers your final gross word count and Net WPM.'
  },
  {
    question: 'How should I combine reading these guides with daily typing mock practice?',
    answer:
      'Start by checking your target exam cutoff and keyboard rules in the relevant guide, spend 15 minutes on structured touch-typing accuracy drills, and then run two timed 10-minute or 15-minute simulations matching your exam duration.'
  }
];

export const EXAM_SPEED_BENCHMARKS: ExamSpeedBenchmarkRow[] = [
  {
    examId: 'cpct',
    examName: 'MP CPCT',
    durationLabel: '15 min',
    englishTarget: '30 Net WPM',
    hindiTarget: '20 Net WPM (Mangal)',
    errorRule: 'Net speed after penalty deduction; Remington GAIL & InScript'
  },
  {
    examId: 'ssc-chsl',
    examName: 'SSC CHSL (LDC / JSA)',
    durationLabel: '10 min',
    englishTarget: '35 WPM (1,750 strokes)',
    hindiTarget: '30 WPM (1,500 strokes)',
    errorRule: 'Max 7% mistakes (UR) / 10% (Reserved); Full & Half mistakes'
  },
  {
    examId: 'ssc-cgl-dest',
    examName: 'SSC CGL DEST',
    durationLabel: '15 min',
    englishTarget: '27 WPM (2,000 strokes / 8,000 KDPH)',
    hindiTarget: 'English Only',
    errorRule: 'Max 5%–7% error cutoff depending on post and category'
  },
  {
    examId: 'rrb-ntpc',
    examName: 'RRB NTPC',
    durationLabel: '10 min',
    englishTarget: '30 Net WPM',
    hindiTarget: '25 Net WPM',
    errorRule: '5% errors ignored; remaining errors × 10 words deducted'
  },
  {
    examId: 'delhi-police-hcm',
    examName: 'Delhi Police HCM',
    durationLabel: '10 min',
    englishTarget: '30 WPM min (50+ WPM = 25 marks)',
    hindiTarget: '25 WPM min',
    errorRule: 'Merit marks (10 to 25 marks) awarded by Net WPM bracket'
  },
  {
    examId: 'patna-hc',
    examName: 'Patna High Court',
    durationLabel: '10 min',
    englishTarget: '40 Net WPM',
    hindiTarget: '30 Net WPM (Mangal)',
    errorRule: 'Minimum 90% accuracy (95% for UR category)'
  },
  {
    examId: 'supreme-court-jca',
    examName: 'Supreme Court JCA',
    durationLabel: '10 min',
    englishTarget: '35 Net WPM',
    hindiTarget: 'English Only',
    errorRule: 'Strict maximum 3% permissible mistakes'
  },
  {
    examId: 'upsssc',
    examName: 'UPSSSC Junior Assistant',
    durationLabel: '5 min each',
    englishTarget: '30 WPM (Mandatory)',
    hindiTarget: '25 WPM (Mandatory)',
    errorRule: 'Both Hindi & English required; minimum 85% accuracy'
  },
  {
    examId: 'bssc-bihar',
    examName: 'Bihar BSSC Clerk',
    durationLabel: '10 min',
    englishTarget: '35 WPM',
    hindiTarget: '30 WPM (Remington GAIL)',
    errorRule: 'Strict 1.5%–2% permissible error threshold'
  },
  {
    examId: 'dsssb',
    examName: 'DSSSB Junior Assistant',
    durationLabel: '10 min',
    englishTarget: '35 WPM (10,500 KDPH)',
    hindiTarget: '30 WPM (9,000 KDPH)',
    errorRule: 'Max 5% errors (UR) / 7% (Reserved)'
  }
];

export const HINDI_EXAM_BENCHMARKS: ExamSpeedBenchmarkRow[] = EXAM_SPEED_BENCHMARKS.filter(
  (row) => row.hindiTarget !== 'English Only'
);

export const ENGLISH_EXAM_BENCHMARKS: ExamSpeedBenchmarkRow[] = EXAM_SPEED_BENCHMARKS;

export const TEN_FINGER_HOME_ROW_GUIDE: FingerHomeRowGuideItem[] = [
  {
    finger: 'Left Pinky',
    homeKey: 'A',
    primaryKeys: '1, Q, A, Z, Left Shift',
    role: 'Controls outer left column and opposite-hand capitalization for right-hand keys.'
  },
  {
    finger: 'Left Ring',
    homeKey: 'S',
    primaryKeys: '2, W, S, X',
    role: 'Builds independent upward and downward reaches without rotating the left wrist.'
  },
  {
    finger: 'Left Middle',
    homeKey: 'D',
    primaryKeys: '3, E, D, C',
    role: 'Handles high-frequency vowel E and core letters D and C.'
  },
  {
    finger: 'Left Index',
    homeKey: 'F (Tactile Bump)',
    primaryKeys: '4, 5, R, T, F, G, V, B',
    role: 'Primary left anchor key; returns immediately to F after reaching T, G, or B.'
  },
  {
    finger: 'Right Index',
    homeKey: 'J (Tactile Bump)',
    primaryKeys: '6, 7, Y, U, H, J, N, M',
    role: 'Primary right anchor key; covers center column Y, H, N and right-center U, J, M.'
  },
  {
    finger: 'Right Middle',
    homeKey: 'K',
    primaryKeys: '8, I, K, , (Comma)',
    role: 'Handles vowel I, K, and comma punctuation cleanly.'
  },
  {
    finger: 'Right Ring',
    homeKey: 'L',
    primaryKeys: '9, O, L, . (Period)',
    role: 'Covers vowel O, L, and sentence-ending period.'
  },
  {
    finger: 'Right Pinky',
    homeKey: '; (Semicolon)',
    primaryKeys: '0, P, ;, /, Enter, Backspace, Right Shift',
    role: 'Manages punctuation, Enter, Backspace, and opposite-hand Shift for left-hand capitals.'
  },
  {
    finger: 'Thumbs',
    homeKey: 'Spacebar',
    primaryKeys: 'Spacebar',
    role: 'Use your dominant thumb lightly to tap Spacebar immediately after each word.'
  }
];

export const EXAMS_FAQS: SeoFaqItem[] = [
  {
    question: 'How do I find the typing test for my exam?',
    answer:
      'Search this directory by exam name or filter by country. Every exam page has its own timer, qualifying speed and scoring rule taken from the official notice or published advertisement where available, with a link to the official source.'
  },
  {
    question: 'Are the typing rules the same for every exam?',
    answer:
      'No. Speed, duration, language, backspace and mistake rules differ by exam. Always confirm the exact rule in your official advertisement before the test.'
  },
  {
    question: 'Is exam typing practice free without login?',
    answer:
      'Yes. Guest practice needs no account. Signing in only saves your progress and lets verified scores appear on the leaderboard.'
  }
];

export const COUNTRIES_FAQS: SeoFaqItem[] = [
  {
    question: 'Which countries have typing exam practice on TypingWallah?',
    answer:
      'TypingWallah covers India and 41 other countries, including Nepal, Pakistan, Bangladesh, the Philippines, the USA, the UK and Canada. Open your country page to see its government typing exam profiles.'
  },
  {
    question: 'Is Nepal typing practice in Nepali?',
    answer:
      'Yes. Nepal pages offer Nepali typing practice for Lok Sewa and related exams, along with the official source to verify the latest notice.'
  },
  {
    question: 'Do foreign exam pages use the same rules as India?',
    answer:
      'No. Each country page follows that country\u2019s own exam pattern, language and keyboard. India-specific rules such as Hindi Mangal are not applied to other countries.'
  }
];

export const PRICING_FAQS: SeoFaqItem[] = [
  {
    question: 'Is TypingWallah free to use?',
    answer:
      'Yes. Core typing practice, exam simulators and lessons are free right now, and guest practice needs no login or payment.'
  },
  {
    question: 'Do I need to pay to practise for CPCT or SSC typing?',
    answer:
      'No. CPCT, SSC and other exam simulators are free to practise. Any future premium plan will be shown on this page before it is charged.'
  }
];

export const LESSONS_FAQS: SeoFaqItem[] = [
  {
    question: 'Where should a beginner start learning typing?',
    answer:
      'Start with Lesson 1, the home row, and unlock lessons one by one. The course builds finger placement first, then speed, across 92 guided lessons.'
  },
  {
    question: 'How do I learn touch typing without looking at the keyboard?',
    answer:
      'Keep your fingers on the home row, look at the screen, and practise short daily lessons. Accuracy first — speed follows once the finger positions become automatic.'
  },
  {
    question: 'Are all typing lessons free?',
    answer:
      'Yes. All 92 lessons are free right now while premium plans are coming soon.'
  }
];

export const LEADERBOARD_FAQS: SeoFaqItem[] = [
  {
    question: 'How does the TypingWallah leaderboard work?',
    answer:
      'Only signed-in scores that are recomputed and verified on our server against the official passage are ranked. Guest scores stay on your device and are never ranked.'
  },
  {
    question: 'Are leaderboard entries real?',
    answer:
      'Yes. There are no fake or seeded entries. If no verified score exists yet, the board stays empty rather than showing invented names.'
  },
  {
    question: 'What is the daily typing challenge?',
    answer:
      'Every day everyone types the same passage. Finish it signed in to publish a verified score, grow your streak and compare your rank.'
  }
];
