import { ExamId, ExamInfo } from '../types';

export const EXAMS_DATA: Record<ExamId, ExamInfo> = {
  cpct: {
    id: 'cpct',
    name: 'MP CPCT',
    fullName: 'Madhya Pradesh Computer Proficiency Certification Test',
    shortTag: 'CPCT Exam',
    slug: 'mp-cpct',
    conductedBy: 'MAP_IT, Government of Madhya Pradesh',
    category: 'state_gov',
    state: 'Madhya Pradesh',
    posts: [
      'Assistant Grade-3 (AG-3)',
      'Data Entry Operator (DEO)',
      'Steno Typist',
      'Computer Operator',
      'Revenue Inspector Clerk',
      'District Collectorate Ministerial Cadre'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typing Test (English & Hindi)',
    overview:
      'CPCT is mandatory for clerical, data entry, and assistant grade-3 appointments in Madhya Pradesh government departments and autonomous agencies. It evaluates computer proficiency via MCQ along with English and Hindi typing speeds in realistic simulated conditions.',
    qualifyingHindiWpm: 20,
    qualifyingEnglishWpm: 30,
    durationMinutes: 15,
    accuracyRequirement: 'No separate accuracy or error % cutoff: only correct words count towards NWPM (Accuracy = NWPM x 100 / GWPM, reference only)',
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'NWPM = Correct Words / Time Taken in Minutes; GWPM = (Correct + Incorrect Words) / Time Taken; English 30 NWPM / Hindi 20 NWPM = 50% scaled score',
    passageType: 'State Governance, e-District Schemes, Revenue Administration',
    freeOrPro: 'free',
    officialSource: 'https://cpct.mp.gov.in',
    notificationDate: '2024-01-15',
    lastVerified: '2025-01-10',
    status: 'Active',
    patternSummary: [
      'English Typing: 15 Minutes duration, target speed minimum 30 WPM',
      'Hindi Typing: 15 Minutes duration, target speed minimum 20 WPM',
      'Keyboard Layouts: Remington GAIL and InScript (Mangal Unicode font)',
      'Official trial mock session of 10 minutes precedes actual test',
      'Scorecard valid as per MP General Administration Department (GAD) circulars'
    ],
    instructions: [
      'Ensure hands are positioned in standard home-row posture before beginning.',
      'In CPCT Hindi, ensure your chosen layout (Remington GAIL or InScript) is correctly selected.',
      'Backspace is enabled in CPCT official exam software to correct inadvertent errors.',
      'Scaled score (no letter grades): English 30-40 NWPM = 50%, 41-50 = 60%, 51-60 = 70%, 61-70 = 80%, 71-80 = 90%, 81+ = 100%; Hindi 20-25 NWPM = 50%, 26-30 = 60%, 31-35 = 70%, 36-40 = 80%, 41-50 = 90%, 51+ = 100%. Below 30 (English) / 20 (Hindi) NWPM is Not Qualified.'
    ],
    faqs: [
      {
        question: 'When is the MP CPCT January 2027 exam scheduled?',
        answer: 'The MP CPCT January 2027 examination is scheduled for 8-10 January 2027. Always verify final shift timings, admit card instructions, and schedule updates on the official MAP_IT portal at cpct.mp.gov.in.'
      },
      {
        question: 'What is the qualifying typing speed for MP CPCT?',
        answer: 'Candidates must achieve a minimum of 30 Net WPM in English typing and 20 Net WPM in Hindi typing (Mangal Unicode) in their respective 15-minute typing sections.'
      },
      {
        question: 'Which Hindi keyboard layouts are supported in MP CPCT?',
        answer: 'MP CPCT officially supports both Remington GAIL and InScript layouts on Mangal Unicode font. Candidates select their preferred layout during the mock trial phase.'
      },
      {
        question: 'Is backspace allowed in the actual MP CPCT typing test?',
        answer: 'Yes, backspace is allowed in official MP CPCT software to edit and correct keystrokes within the current typed text.'
      },
      {
        question: 'What is the exam structure and section duration for MP CPCT?',
        answer: 'The test consists of Section 1 (75 Multiple Choice Computer Proficiency questions in 75 minutes), Section 2 (English 5-minute mock trial followed by a 15-minute typing test), and Section 3 (Hindi 10-minute mock trial followed by a 15-minute typing test).'
      },
      {
        question: 'How is MP CPCT typing speed scored on the scorecard?',
        answer: 'CPCT has no letter grades. Net speed (NWPM = correct words divided by time taken in minutes) is converted to a scaled score: English 30-40 NWPM = 50%, 41-50 = 60%, 51-60 = 70%, 61-70 = 80%, 71-80 = 90%, 81+ = 100%; Hindi 20-25 NWPM = 50%, 26-30 = 60%, 31-35 = 70%, 36-40 = 80%, 41-50 = 90%, 51+ = 100%. Below 30 NWPM in English or 20 NWPM in Hindi, that module is Not Qualified. There is no separate accuracy or error percentage cutoff; wrong words simply do not count towards NWPM.'
      },
      {
        question: 'Which Madhya Pradesh government posts require a CPCT scorecard?',
        answer: 'CPCT is required for posts including Assistant Grade-3 (AG-3), Data Entry Operator (DEO), Steno Typist, Computer Operator, Revenue Inspector Clerk, and District Collectorate Ministerial Cadre roles.'
      },
      {
        question: 'Where should candidates verify official MP CPCT rules and notifications?',
        answer: 'Typing Wallah is an independent mock simulator not affiliated with MAP_IT or the Government of Madhya Pradesh. Candidates must always verify official notifications, passing criteria, and scorecard validity circulars at cpct.mp.gov.in.'
      }
    ],
    relatedExams: ['high-court', 'state-gov', 'ssc-chsl']
  },

  'ssc-chsl': {
    id: 'ssc-chsl',
    name: 'SSC CHSL',
    fullName: 'Staff Selection Commission Combined Higher Secondary Level (Tier II / Typing Test)',
    shortTag: 'SSC CHSL',
    slug: 'ssc-chsl',
    conductedBy: 'Staff Selection Commission (SSC)',
    category: 'central_gov',
    state: 'All India',
    posts: [
      'Lower Division Clerk (LDC)',
      'Junior Secretariat Assistant (JSA)',
      'Data Entry Operator (DEO Grade A)'
    ],
    typingRequired: true,
    skillTestType: 'Typing Test / DEST',
    overview:
      'SSC CHSL typing test evaluates candidates shortlisted for LDC, JSA, and DEO across Central Ministries, Attached Offices, and Constitutional Commissions. Conducted strictly on computerized master passage software.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    keyDepressionsTarget: 1750,
    durationMinutes: 10,
    accuracyRequirement: 'Maximum 7% errors allowed for UR; up to 10% errors allowed for Reserved categories',
    allowedErrorPercent: 7,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Mistake Percentage = (Total Full Mistakes + Half Mistakes * 0.5) / Total Target Words * 100',
    passageType: 'Administrative Proceedings, Socio-Economic Policy, General Knowledge',
    freeOrPro: 'free',
    officialSource: 'https://ssc.gov.in',
    notificationDate: '2024-04-08',
    lastVerified: '2025-01-12',
    status: 'Active',
    patternSummary: [
      'English Medium: 35 WPM (approx. 10,500 KDPH / 1,750 key depressions in 10 minutes)',
      'Hindi Medium: 30 WPM (approx. 9,000 KDPH / 1,500 key depressions in 10 minutes)',
      'Duration: 10 Minutes (15 minutes for eligible PwD/VH candidates with scribe)',
      'Evaluation strictly enforces full and half mistake penalty equations'
    ],
    instructions: [
      'Maintain an even typing cadence to avoid cluster errors near punctuation marks.',
      'Omissions or substitutions of whole words count as Full Mistakes.',
      'Spelling inaccuracies or capitalization mismatches count as Half Mistakes.',
      'Do not hit enter unnecessarily unless a paragraph break is indicated.'
    ],
    faqs: [
      {
        question: 'What is the speed requirement for SSC CHSL English Typing?',
        answer: '35 words per minute in English, corresponding to approx. 1,750 key depressions within 10 minutes.'
      },
      {
        question: 'What is the permissible error percentage in SSC CHSL?',
        answer: 'Generally up to 7% for Unreserved (UR) category and up to 10% for reserved categories (OBC/SC/ST/EWS).'
      }
    ],
    relatedExams: ['ssc-cgl-dest', 'rrb-ntpc', 'delhi-police-hcm']
  },

  'ssc-cgl-dest': {
    id: 'ssc-cgl-dest',
    name: 'SSC CGL DEST',
    fullName: 'SSC Combined Graduate Level Data Entry Skill Test (DEST)',
    shortTag: 'CGL DEST',
    slug: 'ssc-cgl-dest',
    conductedBy: 'Staff Selection Commission (SSC)',
    category: 'central_gov',
    state: 'All India',
    posts: [
      'Tax Assistant (CBDT - Direct Taxes)',
      'Tax Assistant (CBIC - Indirect Taxes & Customs)',
      'Executive Assistant',
      'Inspector of Posts',
      'Auditor & Accountant posts requiring DEST'
    ],
    typingRequired: true,
    skillTestType: 'Data Entry Speed Test (DEST)',
    overview:
      'DEST is conducted by SSC for various Central Government posts including Tax Assistant (CBIC/CBDT), Executive Assistant, and others requiring rigorous continuous keyboard input accuracy.',
    qualifyingEnglishWpm: 27,
    keyDepressionsTarget: 2000,
    durationMinutes: 15,
    accuracyRequirement: 'Maximum 5% to 7% error cutoff depending on post notification and category',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard'],
    scoringMethod: 'Key Depressions Per Hour (KDPH) minimum 8,000 with under 5% mistake ratio',
    passageType: 'Fiscal Policy, Corporate Governance, Revenue Ledgers, Infrastructure',
    freeOrPro: 'free',
    officialSource: 'https://ssc.gov.in',
    notificationDate: '2024-06-24',
    lastVerified: '2025-01-14',
    status: 'Active',
    patternSummary: [
      'Duration: 15 Minutes test session',
      'Target: 2,000 Key Depressions (approx. 8,000 KDPH / ~27 WPM)',
      'Conducted on computer screens with on-screen master passage',
      'Strict error calculation based on word substitutions and omitted characters'
    ],
    instructions: [
      'Key to CGL DEST is zero omitted lines; track your current word continuously.',
      'Complete the passage accurately before attempting to re-type or edit earlier text.',
      'Pay special attention to numerical figures, brackets, and alphanumeric codes.'
    ],
    faqs: [
      {
        question: 'How many key depressions are required in SSC CGL DEST?',
        answer: '2,000 key depressions within 15 minutes, equivalent to 8,000 key depressions per hour.'
      },
      {
        question: 'Is DEST mandatory for all SSC CGL posts?',
        answer: 'DEST is mandatory for all posts where typing/data entry skill is explicitly prescribed in the recruitment notice, such as Tax Assistant.'
      }
    ],
    relatedExams: ['ssc-chsl', 'rrb-ntpc']
  },

  'ssc-selection-post': {
    id: 'ssc-selection-post',
    name: 'SSC Selection Post',
    fullName: 'SSC Selection Posts (Phase Examinations) Skill Test',
    shortTag: 'Selection Post',
    slug: 'ssc-selection-post',
    conductedBy: 'Staff Selection Commission (SSC)',
    category: 'central_gov',
    state: 'All India',
    posts: [
      'Junior Computer Assistant',
      'Data Entry Operator Grade B',
      'Clerk-cum-Typist (Autonomous Laboratories & Bureaus)',
      'Store Keeper & Office Assistant'
    ],
    typingRequired: true,
    skillTestType: 'Typing Test / Skill Test',
    overview:
      'SSC Selection Posts include departmental posts across diverse Central Government organizations where skill/typing tests are prescribed as mandatory qualifying criteria.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    keyDepressionsTarget: 1750,
    durationMinutes: 10,
    accuracyRequirement: '7% for UR, 10% for Reserved categories',
    allowedErrorPercent: 7,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Mistake Percentage against target passage length',
    passageType: 'Scientific Reports, Departmental Bulletins, Administrative Rules',
    freeOrPro: 'pro',
    officialSource: 'https://ssc.gov.in',
    notificationDate: '2024-02-26',
    lastVerified: '2025-01-08',
    status: 'Active',
    patternSummary: [
      'English 35 WPM / Hindi 30 WPM for 10 minutes',
      'Post-specific speed requirements as per regional recruitment annexures',
      'Conducted at designated SSC regional computer centers'
    ],
    instructions: [
      'Review your post-specific qualification notice for language options.',
      'Maintain rhythm across technical terms and formal citations.'
    ],
    faqs: [
      {
        question: 'Is typing required for every SSC Selection Post?',
        answer: 'No. Only specific posts (such as Data Entry Operator or Clerk-cum-Typist) explicitly stipulate typing tests in their recruitment rules.'
      }
    ],
    relatedExams: ['ssc-chsl', 'ssc-cgl-dest']
  },

  'ssc-steno': {
    id: 'ssc-steno',
    name: 'SSC Stenographer',
    fullName: 'SSC Stenographer Grade C & D Skill Test (Computer Transcription)',
    shortTag: 'SSC Steno',
    slug: 'ssc-steno',
    conductedBy: 'Staff Selection Commission (SSC)',
    category: 'central_gov',
    state: 'All India',
    posts: [
      'Stenographer Grade C (Ministries & Secretariats)',
      'Stenographer Grade D (Subordinate Offices)'
    ],
    typingRequired: true,
    skillTestType: 'Shorthand Transcription on Computer',
    overview:
      'Evaluates candidates on shorthand dictation followed by transcription on computer keyboards within stipulated time limits with permissible error thresholds.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 50,
    accuracyRequirement: 'Maximum 5% mistakes for Grade C UR; 7% for Grade D UR',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Evaluation based on percentage of transcription errors from master speech',
    passageType: 'Parliamentary Debates, Editorial Articles, Official Speeches',
    freeOrPro: 'pro',
    officialSource: 'https://ssc.gov.in',
    notificationDate: '2024-07-26',
    lastVerified: '2025-01-11',
    status: 'Active',
    patternSummary: [
      'Transcription time: 50 mins (English Grade D), 40 mins (English Grade C)',
      'Hindi transcription: 65 mins (Grade D), 55 mins (Grade C)',
      'Dictation given at 100 WPM (Grade C) or 80 WPM (Grade D) for 10 mins'
    ],
    instructions: [
      'Transcription must strictly match audio dictation without omissions.',
      'Check spellings of proper nouns, dates, and constitutional terms.'
    ],
    faqs: [
      {
        question: 'What is the permissible mistake limit in SSC Steno?',
        answer: '5% to 7% for UR candidates depending on Grade C or Grade D classifications.'
      }
    ],
    relatedExams: ['ssc-chsl', 'high-court']
  },

  'rrb-ntpc': {
    id: 'rrb-ntpc',
    name: 'RRB NTPC',
    fullName: 'Railway Recruitment Board NTPC Typing Skill Test (TST)',
    shortTag: 'RRB NTPC',
    slug: 'rrb-ntpc',
    conductedBy: 'Railway Recruitment Boards (Ministry of Railways)',
    category: 'railways',
    state: 'All India',
    posts: [
      'Junior Clerk cum Typist',
      'Accounts Clerk cum Typist',
      'Senior Clerk cum Typist',
      'Junior Time Keeper',
      'Senior Time Keeper'
    ],
    typingRequired: true,
    skillTestType: 'Typing Skill Test (TST)',
    overview:
      'Conducted for non-technical popular category clerical posts in Indian Railways. Evaluation uses an official penalty formula where 5% mistakes are ignored and remaining mistakes carry a 10-word penalty deduction from gross words typed.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 10,
    accuracyRequirement: 'Official Formula: 5% mistakes ignored, remaining mistakes * 10 deducted from total words typed',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Net WPM = (Total Typed Words - (Penalty Mistakes * 10)) / 10',
    passageType: 'Railway Logistics, Passenger Safety, Track Operations, Modernization',
    freeOrPro: 'free',
    officialSource: 'https://rrbcdg.gov.in',
    notificationDate: '2024-09-14',
    lastVerified: '2025-01-10',
    status: 'Active',
    patternSummary: [
      'English Medium: 30 WPM minimum net speed',
      'Hindi Medium: 25 WPM minimum net speed (Mangal Unicode — InScript & Remington GAIL)',
      'Duration: 10 Minutes continuous typing',
      'Formula: Net Words = Gross Words - (Mistakes exceeding 5% * 10)'
    ],
    instructions: [
      'Do not stop typing even if an error is made; speed volume helps offset isolated mistakes.',
      'Under the 10x penalty rule, each mistake beyond 5% reduces your net word count by 10 words.',
      'If you complete the passage before 10 minutes, restart typing from the beginning after pressing Space.'
    ],
    faqs: [
      {
        question: 'What is the RRB NTPC mistake penalty formula?',
        answer: '5% of total words typed are ignored as permissible errors. For every additional error, 10 words are deducted from gross words before dividing by 10 minutes.'
      },
      {
        question: 'Which Hindi keyboard layouts are available for RRB NTPC practice?',
        answer: 'RRB official guidelines specify Mangal Unicode layouts. On Typing Wallah, you can practice Hindi typing in Mangal Unicode using both InScript and Remington GAIL layouts.'
      }
    ],
    relatedExams: ['ssc-chsl', 'cpct']
  },

  'delhi-police-hcm': {
    id: 'delhi-police-hcm',
    name: 'Delhi Police HCM',
    fullName: 'Delhi Police Head Constable (Ministerial) Typing Test',
    shortTag: 'DP HCM',
    slug: 'delhi-police-hcm',
    conductedBy: 'Delhi Police & SSC',
    category: 'delhi',
    state: 'Delhi',
    posts: [
      'Head Constable (Ministerial) in Delhi Police'
    ],
    typingRequired: true,
    skillTestType: 'Typing Speed Test (Scored out of 25 Marks)',
    overview:
      'Evaluates shortlisted candidates for ministerial clerical postings in Delhi Police. Unlike purely qualifying exams, typing speed in Delhi Police HCM awards merit marks up to 25 marks based on speed brackets.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 10,
    accuracyRequirement: 'Max 25 Marks awarded based on achieved Net Speed brackets (30 WPM to 50+ WPM)',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Marks system: 30 WPM = 10 Marks, 35 WPM = 12 Marks, 40 WPM = 15 Marks, 45 WPM = 18 Marks, 50+ WPM = 25 Marks',
    passageType: 'Police Administration, Cyber Crime Prevention, Law & Order, Public Safety',
    freeOrPro: 'free',
    officialSource: 'https://delhipolice.gov.in',
    notificationDate: '2023-11-20',
    lastVerified: '2025-01-05',
    status: 'Active',
    patternSummary: [
      'English: 30 WPM minimum for 10 marks (50+ WPM for maximum 25 marks)',
      'Hindi: 25 WPM minimum for 10 marks',
      'Test Duration: 10 Minutes',
      'Marks are added to the final merit compilation'
    ],
    instructions: [
      'Aim for 50+ Net WPM to secure maximum 25 merit marks in final selection.',
      'Exercise caution with numerical details and acronyms frequently seen in police passages.'
    ],
    faqs: [
      {
        question: 'Are marks awarded for typing test in Delhi Police HCM?',
        answer: 'Yes, up to 25 marks are awarded based on candidate Net WPM performance brackets.'
      }
    ],
    relatedExams: ['ssc-chsl', 'dsssb']
  },

  'high-court': {
    id: 'high-court',
    name: 'High Court & District Courts',
    fullName: 'High Court & Subordinate District Courts Assistant / Typist Examination',
    shortTag: 'High Court',
    slug: 'high-court-clerk',
    conductedBy: 'High Court Recruitment Cells (MP, Allahabad, Rajasthan, Bombay, Patna)',
    category: 'courts',
    state: 'Multi-State',
    posts: [
      'Junior Judicial Assistant (JJA)',
      'Clerk-cum-Typist',
      'Assistant Grade-3 (Judiciary)',
      'Court Reader & Typist',
      'Stenographer Grade-III'
    ],
    typingRequired: true,
    skillTestType: 'Legal Passage Typing Test',
    overview:
      'High Courts and District Sessions Courts conduct rigorous typing examinations evaluating legal vocabulary, statutory provisions, and extempore court dictation. Strict backspace and accuracy cutoffs are enforced.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    durationMinutes: 10,
    accuracyRequirement: 'Strict error deduction (often 0.5 marks deducted per error or backspace disabled in official halls)',
    allowedErrorPercent: 3,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Deduction of marks for spelling, punctuation, and formatting inaccuracies',
    passageType: 'Constitutional Law, Civil Procedure, Criminal Trial Judgments, Latin Maxims',
    freeOrPro: 'free',
    officialSource: 'https://mphc.gov.in / https://allahabadhighcourt.in',
    notificationDate: '2024-03-12',
    lastVerified: '2025-01-13',
    status: 'Active',
    patternSummary: [
      'English: 35-40 WPM on specialized judicial passages',
      'Hindi: 30-35 WPM on Mangal Unicode (Remington GAIL & InScript)',
      'Duration: 5 to 10 Minutes depending on the specific High Court rule book',
      'High weightage placed on correct legal terminology and citations'
    ],
    instructions: [
      'Pay close attention to Latin legal maxims (e.g. prima facie, ultra vires, habeas corpus).',
      'Do not substitute legal terms with common synonyms.',
      'Practice with backspace restriction enabled to prepare for strict judicial exam halls.'
    ],
    faqs: [
      {
        question: 'Which Hindi font is supported for High Court typing practice?',
        answer: 'Typing Wallah provides Mangal Unicode Hindi typing with both Remington GAIL and InScript keyboard layouts used across High Court skill tests.'
      }
    ],
    relatedExams: ['supreme-court-jca', 'cpct', 'upsssc']
  },

  'patna-hc': {
    id: 'patna-hc',
    name: 'Patna High Court',
    fullName: 'Patna High Court Assistant & Computer Operator-cum-Typist Skill Test',
    shortTag: 'Patna HC',
    slug: 'patna-high-court',
    conductedBy: 'High Court of Judicature at Patna',
    category: 'courts',
    state: 'Bihar',
    posts: [
      'Assistant (Group-B)',
      'Computer Operator-cum-Typist',
      'Court Reader-cum-Deposition Writer',
      'Stenographer Grade-III'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typing Test (English & Hindi)',
    overview:
      'Patna High Court conducts authentic bilingual typing tests for recruitment to Assistant and Typist cadres. Candidates must type the displayed passage with high accuracy and speed within strict 10-minute intervals.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 40,
    durationMinutes: 10,
    accuracyRequirement: 'Minimum 90% accuracy (95% for UR category)',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Evaluation as per Patna HC guidelines with deduction for spelling and punctuation errors',
    passageType: 'Legal judgments, socio-economic issues, administrative notifications',
    freeOrPro: 'free',
    officialSource: 'https://patnahighcourt.gov.in',
    notificationDate: '2024-04-10',
    lastVerified: '2025-02-15',
    status: 'Active',
    patternSummary: [
      'English Typing: 40 WPM for 10 minutes (approx. 400-420 words)',
      'Hindi Typing: 30 WPM for 10 minutes on Remington GAIL / InScript',
      'Two-box split display layout (Reference text on top, typing box below)',
      'Candidate must maintain high accuracy to qualify for merit list'
    ],
    instructions: [
      'Kindly type the highlighted word to proceed further.',
      'Kindly note, you can edit the text contents that you have typed.',
      'Correct/Wrong words turn Green/Red respectively.',
      'Kindly note, it is mandatory for you to type the entire text contents to submit.',
      'Upon timeout, the system will automatically submit your response.'
    ],
    faqs: [
      {
        question: 'What is the qualifying speed for Patna High Court English typing?',
        answer: 'Candidates must achieve a minimum of 40 Net WPM with at least 90% accuracy.'
      },
      {
        question: 'Which keyboard layout is supported for Hindi typing in Patna HC?',
        answer: 'Remington GAIL and InScript layouts using Mangal Unicode font are standard.'
      }
    ],
    relatedExams: ['high-court', 'bssc-bihar', 'supreme-court-jca']
  },

  'supreme-court-jca': {
    id: 'supreme-court-jca',
    name: 'Supreme Court JCA',
    fullName: 'Supreme Court of India Junior Court Assistant (JCA) Typing Test',
    shortTag: 'SCI JCA',
    slug: 'supreme-court-jca',
    conductedBy: 'Supreme Court of India Recruitment Cell',
    category: 'courts',
    state: 'New Delhi',
    posts: [
      'Junior Court Assistant (JCA)'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typing Test (English Only)',
    overview:
      'The Supreme Court of India conducts one of the country’s most prestigious typing skill tests for Junior Court Assistants. Held in English on computer terminals with a strict 3% error ceiling.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 10,
    accuracyRequirement: '35 WPM with not more than 3% permissible mistakes on computer',
    allowedErrorPercent: 3,
    supportedKeyboards: ['standard'],
    scoringMethod: 'Strict error check: errors exceeding 3% of master text result in immediate disqualification',
    passageType: 'Supreme Court Landmark Rulings, Appellate Judgments, Constitutional Benches',
    freeOrPro: 'pro',
    officialSource: 'https://main.sci.gov.in',
    notificationDate: '2022-06-18',
    lastVerified: '2024-12-20',
    status: 'Active',
    patternSummary: [
      'Language: English Only',
      'Target Speed: 35 Words Per Minute',
      'Permissible Mistakes: Maximum 3% allowed',
      'Duration: 10 Minutes'
    ],
    instructions: [
      'Accuracy is paramount: mistakes exceeding 3% mean disqualification regardless of speed.',
      'Transcribe case citations, paragraph numbers, and legal nomenclature meticulously.'
    ],
    faqs: [
      {
        question: 'Is Hindi typing tested in Supreme Court JCA?',
        answer: 'No. The Supreme Court JCA typing test is strictly conducted in English.'
      },
      {
        question: 'What is the maximum allowed mistake percentage in SCI JCA?',
        answer: 'Not more than 3% mistakes are permitted as per the official recruitment gazette.'
      }
    ],
    relatedExams: ['high-court', 'ssc-cgl-dest']
  },

  upsssc: {
    id: 'upsssc',
    name: 'UPSSSC Junior Assistant',
    fullName: 'Uttar Pradesh Subordinate Services Selection Commission (UPSSSC) Junior Assistant & Typist',
    shortTag: 'UPSSSC JA',
    slug: 'upsssc-junior-assistant',
    conductedBy: 'UPSSSC, Government of Uttar Pradesh',
    category: 'state_gov',
    state: 'Uttar Pradesh',
    posts: [
      'Junior Assistant (कनिष्ठ सहायक)',
      'Junior Clerk',
      'Assistant Grade-3',
      'Data Entry Operator in UP Government Departments'
    ],
    typingRequired: true,
    skillTestType: 'Bilingual Typing Skill Test (Hindi & English both mandatory)',
    overview:
      'UPSSSC conducts bilingual typing tests where candidates MUST qualify BOTH English (30 WPM) and Hindi (25 WPM) sections. Tests are conducted for 5 minutes each on computer terminals.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: 'Minimum 85% Accuracy on both English and Hindi sections',
    allowedErrorPercent: 15,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Net WPM calculated across 5-minute session for each language independently',
    passageType: 'UP State Administration, Rural Development, Public Health, Infrastructure',
    freeOrPro: 'free',
    officialSource: 'https://upsssc.gov.in',
    notificationDate: '2023-08-04',
    lastVerified: '2025-01-11',
    status: 'Active',
    patternSummary: [
      'Both Hindi and English typing are mandatory to qualify the exam',
      'Hindi Typing: 25 WPM for 5 Minutes duration (Mangal Unicode — InScript & Remington GAIL)',
      'English Typing: 30 WPM for 5 Minutes duration',
      'Qualifying in nature; mandatory for final recommendation'
    ],
    instructions: [
      'Do not neglect either language; failure in either Hindi or English results in overall rejection.',
      'Practice 5-minute sprints to build intense early speed.'
    ],
    faqs: [
      {
        question: 'Are both Hindi and English typing mandatory in UPSSSC Junior Assistant?',
        answer: 'Yes. Qualifying both Hindi (25 WPM) and English (30 WPM) typing tests is strictly compulsory.'
      },
      {
        question: 'Which Hindi layout is supported in UPSSSC typing practice?',
        answer: 'Typing Wallah supports Mangal Unicode Hindi typing using both InScript and Remington GAIL layouts.'
      }
    ],
    relatedExams: ['cpct', 'high-court', 'bssc-bihar']
  },

  'bssc-bihar': {
    id: 'bssc-bihar',
    name: 'Bihar BSSC Clerk',
    fullName: 'Bihar Staff Selection Commission (BSSC) Inter Level Typist / Clerk Examination',
    shortTag: 'BSSC Typist',
    slug: 'bssc-bihar-clerk',
    conductedBy: 'Bihar Staff Selection Commission (BSSC)',
    category: 'state_gov',
    state: 'Bihar',
    posts: [
      'Revenue Employee Clerk',
      'Panchayat Secretary (Computer Typing Cadre)',
      'Clerk-cum-Typist',
      'Steno-Typist in Bihar Secretariat & Collectorates'
    ],
    typingRequired: true,
    skillTestType: 'Typing & Computer Proficiency Test',
    overview:
      'BSSC conducts typing examinations for 2nd Inter Level and Graduate Level clerical vacancies across Bihar government secretariats and district collectorates.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    durationMinutes: 10,
    accuracyRequirement: 'Maximum 1.5% to 2% error limit as per recent commission guidelines',
    allowedErrorPercent: 2,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Strict error deduction with 1.5% permissible errors threshold',
    passageType: 'Bihar Governance, Land Reforms, Panchayati Raj, Historical Heritage',
    freeOrPro: 'pro',
    officialSource: 'https://bssc.bihar.gov.in',
    notificationDate: '2023-09-19',
    lastVerified: '2025-01-07',
    status: 'Active',
    patternSummary: [
      'Hindi Typing: 30 WPM for 10 Minutes (Mangal Remington GAIL)',
      'English Typing: 35 WPM for 10 Minutes',
      'Strict error limit: max 1.5% permissible mistakes'
    ],
    instructions: [
      'Pay close attention to halant and complex conjuncts in Hindi typing.',
      'Avoid continuous backspacing as time is critical in 10-minute sessions.'
    ],
    faqs: [
      {
        question: 'What is the required Hindi speed for BSSC Clerk Typist?',
        answer: '30 Words Per Minute in Hindi on Mangal Remington GAIL layout.'
      }
    ],
    relatedExams: ['upsssc', 'cpct']
  },

  dsssb: {
    id: 'dsssb',
    name: 'DSSSB Junior Assistant / LDC',
    fullName: 'Delhi Subordinate Services Selection Board (DSSSB) LDC, Junior Assistant & Steno',
    shortTag: 'DSSSB JA',
    slug: 'dsssb-junior-assistant',
    conductedBy: 'DSSSB, Government of NCT of Delhi',
    category: 'delhi',
    state: 'Delhi',
    posts: [
      'Grade-IV Junior Assistant',
      'Lower Division Clerk (LDC)',
      'Assistant Grade-I (Delhi State Civil Supplies & DSIIDC)',
      'Stenographer Grade-III'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typing Skill Test',
    overview:
      'DSSSB conducts skill tests for clerical and ministerial appointments across Delhi Government departments, MCD, NDMC, and autonomous Delhi corporations.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    durationMinutes: 10,
    accuracyRequirement: 'Maximum 5% errors permissible for UR; 7% for Reserved categories',
    allowedErrorPercent: 5,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Net WPM calculation with mistake percentage cutoff',
    passageType: 'Municipal Administration, Urban Governance, Education & Healthcare in Delhi',
    freeOrPro: 'free',
    officialSource: 'https://dsssb.delhi.gov.in',
    notificationDate: '2024-01-09',
    lastVerified: '2025-01-12',
    status: 'Active',
    patternSummary: [
      'English: 35 WPM on computer (10,500 KDPH)',
      'Hindi: 30 WPM on computer (9,000 KDPH on Mangal font)',
      'Duration: 10 Minutes',
      'Candidate selects either English or Hindi medium'
    ],
    instructions: [
      'Position accuracy first; DSSSB rejects candidates exceeding the 5% error ceiling regardless of gross speed.',
      'Check screen calibration and keyboard response before the mock countdown ends.'
    ],
    faqs: [
      {
        question: 'Can I choose between English and Hindi in DSSSB?',
        answer: 'Yes, DSSSB allows candidates to opt for either English (35 WPM) or Hindi (30 WPM) typing.'
      }
    ],
    relatedExams: ['ssc-chsl', 'delhi-police-hcm']
  },

  'state-gov': {
    id: 'state-gov',
    name: 'State Secretariat & Ministerial',
    fullName: 'State Government Secretariats, Revenue Boards & Clerical Cadres',
    shortTag: 'State Gov',
    slug: 'state-secretariat-clerk',
    conductedBy: 'Various State Public Service Commissions & Subordinate Boards',
    category: 'state_gov',
    state: 'Various States (MP, Rajasthan, Maharashtra, Haryana)',
    posts: [
      'Secretariat Assistant',
      'LDC / Clerk-cum-Typist',
      'Revenue Patwari & Typist',
      'Judicial Record Keeper'
    ],
    typingRequired: true,
    skillTestType: 'Computer Proficiency & Typing Test',
    overview:
      'Comprehensive benchmark testing for state ministerial posts requiring standard typing speeds in regional and national administrative contexts.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 10,
    accuracyRequirement: '80% to 90% Net Accuracy based on respective state service rules',
    allowedErrorPercent: 8,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Standard Net WPM formula: (Gross Characters / 5 - Errors) / Duration',
    passageType: 'State Budgeting, Public Welfare Policies, e-Governance, Regional Development',
    freeOrPro: 'free',
    officialSource: 'State Government Gazette Notifications',
    notificationDate: '2024-01-01',
    lastVerified: '2025-01-10',
    status: 'Active',
    patternSummary: [
      'English: 30 WPM / Hindi: 25 WPM standard benchmark',
      'Test Duration: 10 Minutes',
      'Flexible options for Remington GAIL and InScript layout'
    ],
    instructions: [
      'Consistent daily practice ensures muscle memory across long passages.',
      'Maintain upright posture and minimize looking down at physical keys.'
    ],
    faqs: [
      {
        question: 'What is the average state government typing requirement?',
        answer: 'Most state commissions prescribe 30 WPM for English typing and 25 WPM for Hindi typing in 10-minute sessions.'
      }
    ],
    relatedExams: ['cpct', 'upsssc', 'ssc-chsl']
  },

  'autonomous-inst': {
    id: 'autonomous-inst',
    name: 'AIIMS & Autonomous Institutes JAA',
    fullName: 'AIIMS, IITs, NITs & Central Universities Junior Administrative Assistant (JAA)',
    shortTag: 'Autonomous JAA',
    slug: 'autonomous-institutes-clerk',
    conductedBy: 'National Testing Agency (NTA) & Autonomous Recruitment Cells',
    category: 'autonomous',
    state: 'All India',
    posts: [
      'Junior Administrative Assistant (JAA)',
      'Lower Division Clerk (LDC)',
      'Data Entry Operator Grade-A',
      'Office Attendant & Clerk'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typing Test (NTA / Institute Pattern)',
    overview:
      'NTA and individual premier institutes (AIIMS, IITs, NITs, Central Universities) conduct typing skill tests for ministerial staff handling student records, hospital admissions, and academic administration.',
    qualifyingHindiWpm: 30,
    qualifyingEnglishWpm: 35,
    keyDepressionsTarget: 1750,
    durationMinutes: 10,
    accuracyRequirement: 'Standard 7% error limit for General category; qualifying in nature',
    allowedErrorPercent: 7,
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Mistake Percentage against target passage length',
    passageType: 'Academic Research, Medical Technology, Higher Education Policy',
    freeOrPro: 'pro',
    officialSource: 'https://creaiims.aiimsexams.ac.in / https://nta.ac.in',
    notificationDate: '2024-05-15',
    lastVerified: '2025-01-10',
    status: 'Active',
    patternSummary: [
      'English: 35 WPM / Hindi: 30 WPM on computer',
      'Duration: 10 Minutes continuous session',
      'Conducted under NTA or institutional recruitment software'
    ],
    instructions: [
      'Focus on scientific terminology and academic documentation syntax.',
      'Exercise caution with capitalized acronyms (AIIMS, ICMR, CSIR, UGC).'
    ],
    faqs: [
      {
        question: 'Who conducts typing tests for AIIMS Junior Administrative Assistant?',
        answer: 'Typically conducted by AIIMS Examination Section or National Testing Agency (NTA) on standard computer testing platforms.'
      }
    ],
    relatedExams: ['ssc-chsl', 'dsssb']
  },

  'nepal-lok-sewa': {
    id: 'nepal-lok-sewa',
    name: 'Nepal Lok Sewa',
    fullName: 'Nepal Lok Sewa Aayog (Public Service Commission) Kharidar / Nayab Subba / Computer Operator Typing Test',
    shortTag: 'Lok Sewa',
    slug: 'nepal-lok-sewa',
    conductedBy: 'Lok Sewa Aayog, Nepal (Public Service Commission)',
    category: 'international',
    state: 'Nepal',
    posts: [
      'Kharidar (Non-Gazetted Second Class)',
      'Nayab Subba (Non-Gazetted First Class)',
      'Computer Operator',
      'Assistant Computer Operator'
    ],
    typingRequired: true,
    skillTestType: 'Computer Skill Test (Devanagari Nepali & English Typing, 5 Minutes Each)',
    overview:
      'First international exam on TypingWallah. Nepal Lok Sewa Aayog skill tests for Kharidar and Nayab Subba include Devanagari typing of a 150-word text in 5 minutes and English typing of a 200-word text in 5 minutes. Correct words per minute decide the marks: full marks at 25 correct WPM in Devanagari and 30 correct WPM in English. Computer Operator posts use longer texts (Devanagari 200 words, English 225 words, 5 minutes each). Always verify the pattern in your own vacancy notice and syllabus at psc.gov.np.',
    qualifyingHindiWpm: 25,
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: 'Marks by correct words per minute: Devanagari full marks (2.5) at 25+ correct WPM, English full marks (2.5) at 30+ correct WPM (Kharidar/Nayab Subba); wrong words are deducted',
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Correct WPM = (Total Words Typed - Wrong Words) / 5 Minutes; marks follow the official Lok Sewa table',
    passageType: 'Public Administration, Computer Skills, Agriculture, Environment (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://psc.gov.np',
    notificationDate: '2024-07-04',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Kharidar / Nayab Subba: Devanagari 150 words in 5 minutes (2.5 marks), English 200 words in 5 minutes (2.5 marks)',
      'Full marks at 25 correct WPM (Devanagari) and 30 correct WPM (English); marks start at 5 / 6 correct WPM',
      'Computer Operator: Devanagari 200 words and English 225 words, 5 minutes each',
      'Correct WPM = (total words typed - wrong words) / 5; punctuation counts',
      'Practice here in Devanagari Unicode (Remington GAIL / InScript layouts); if your centre uses Preeti, also practise that layout before the exam'
    ],
    instructions: [
      'Accuracy before speed: a wrong word is deducted from your total, so clean typing scores more than fast careless typing.',
      'Type every punctuation mark exactly as given, including the Devanagari danda.',
      'Practise 5-minute sprints in both Nepali and English; both sections carry marks.',
      'Verify layout (Preeti or Unicode) and pattern from your vacancy notice; provincial commissions may differ.'
    ],
    faqs: [
      {
        question: 'What is the Lok Sewa Kharidar typing test pattern?',
        answer: 'Devanagari typing of a 150-word text in 5 minutes and English typing of a 200-word text in 5 minutes, each worth 2.5 marks in the computer skill test. Full marks need 25 correct WPM in Devanagari and 30 correct WPM in English.'
      },
      {
        question: 'How is Lok Sewa typing speed calculated?',
        answer: 'Correct words per minute = (total words typed minus wrong words) divided by 5 minutes. Marks follow the official table, starting at 5 correct WPM in Devanagari and 6 in English.'
      },
      {
        question: 'Which keyboard layout should I practise for Lok Sewa?',
        answer: 'The syllabus says Devanagari typing without naming one layout. Many centres use Preeti, others Unicode. TypingWallah practises Devanagari Unicode with Remington GAIL and InScript layouts; check your notice and also practise Preeti if your centre uses it.'
      },
      {
        question: 'Is TypingWallah affiliated with Lok Sewa Aayog?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern at psc.gov.np and in your vacancy notice.'
      }
    ],
    relatedExams: ['cpct', 'upsssc', 'state-gov']
  },

  'pakistan-fpsc': {
    id: 'pakistan-fpsc',
    name: 'Pakistan FPSC',
    fullName: 'Pakistan Federal Public Service Commission (FPSC) LDC / UDC / Stenotypist Typing Test',
    shortTag: 'FPSC',
    slug: 'pakistan-fpsc',
    conductedBy: 'Federal Public Service Commission, Pakistan (FPSC)',
    category: 'international',
    state: 'Pakistan',
    posts: [
      'Lower Division Clerk (LDC)',
      'Upper Division Clerk (UDC)',
      'Stenotypist (BS-14)',
      'Data Entry Operator'
    ],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (advertisement-specific duration, commonly 5-10 Minutes)',
    overview:
      'Second international country on TypingWallah. FPSC federal clerical posts commonly ask for English typing of about 30 words per minute for LDC/UDC posts, while Stenotypist (BS-14) posts commonly ask for 40 WPM typing together with 80 WPM shorthand. Exact speed, duration and backspace rules are set in each advertisement, so always verify your own advertisement at fpsc.gov.pk. Practice here is English typing; Urdu typing practice is planned later.',
    qualifyingEnglishWpm: 30,
    durationMinutes: 10,
    accuracyRequirement: 'Advertisement-specific: commonly 30 WPM English for LDC/UDC and 40 WPM typing (plus 80 WPM shorthand) for Stenotypist; high accuracy expected',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes (site standard evaluation; verify advertisement rules)',
    passageType: 'Federal Secretariat Correspondence, Public Service, E-Governance (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://fpsc.gov.pk',
    notificationDate: '2026-11-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'LDC / UDC: English typing about 30 WPM (advertisement-specific)',
      'Stenotypist (BS-14): typing about 40 WPM plus shorthand about 80 WPM',
      'Duration is set by the advertisement/centre, commonly 5 or 10 minutes; practise both here',
      'Backspace rules vary by centre software; train with high accuracy so either rule is safe',
      'English practice is live here; Urdu typing practice is planned later'
    ],
    instructions: [
      'Read your advertisement first: speed, duration and backspace rule come from that notice.',
      'Aim 5 WPM above your post target so test-day nervousness does not drop you below it.',
      'Practise official English vocabulary: file numbers, dates, designations and punctuation.',
      'Stenotypist candidates must train shorthand dictation separately; this simulator practises the typing part.'
    ],
    faqs: [
      {
        question: 'What typing speed does FPSC ask for LDC?',
        answer: 'Federal LDC/UDC advertisements commonly ask for about 30 WPM English typing. The exact requirement is always in your own advertisement at fpsc.gov.pk.'
      },
      {
        question: 'What is the FPSC Stenotypist typing requirement?',
        answer: 'Stenotypist (BS-14) posts commonly ask for 80 WPM shorthand and 40 WPM typing. This simulator practises the typing part; shorthand dictation needs separate training.'
      },
      {
        question: 'Is Urdu typing available here for FPSC?',
        answer: 'Not yet. English typing practice is live; Urdu typing is planned as a later phase. Check your advertisement whether your post tests Urdu.'
      },
      {
        question: 'Is TypingWallah affiliated with FPSC?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern at fpsc.gov.pk and in your advertisement.'
      }
    ],
    relatedExams: ['pakistan-ppsc', 'nepal-lok-sewa', 'state-gov']
  },

  'pakistan-ppsc': {
    id: 'pakistan-ppsc',
    name: 'Pakistan PPSC',
    fullName: 'Punjab Public Service Commission (PPSC) Junior Clerk Typing Test',
    shortTag: 'PPSC',
    slug: 'pakistan-ppsc',
    conductedBy: 'Punjab Public Service Commission, Pakistan (PPSC)',
    category: 'international',
    state: 'Punjab, Pakistan',
    posts: [
      'Junior Clerk (BS-11)',
      'Senior Assistant',
      'Stenographer',
      'Data Entry Operator'
    ],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test on Computer (advertisement-specific duration)',
    overview:
      'PPSC Junior Clerk (BS-11) advertisements commonly ask for English typing of about 25 words per minute on computer, tested after the written examination. Other PPSC posts set their own speeds in the advertisement. Always verify your own advertisement at ppsc.gop.pk. Practice here is English typing; Urdu typing practice is planned later.',
    qualifyingEnglishWpm: 25,
    durationMinutes: 10,
    accuracyRequirement: 'Advertisement-specific: Junior Clerk commonly 25 WPM English on computer; high accuracy expected',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes (site standard evaluation; verify advertisement rules)',
    passageType: 'District Administration, Clerical Work, Digital Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://ppsc.gop.pk',
    notificationDate: '2025-01-01',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Junior Clerk (BS-11): English typing about 25 WPM on computer (advertisement-specific)',
      'Typing test is held after the written test for shortlisted candidates',
      'Duration and backspace rules are set by the advertisement/centre; practise 5 and 10 minutes here',
      'Train to 30+ WPM so the 25 WPM bar stays safe under pressure',
      'English practice is live here; Urdu typing practice is planned later'
    ],
    instructions: [
      'Read your advertisement first: speed, duration and backspace rule come from that notice.',
      'Build accuracy before speed; wrong words reduce net speed.',
      'Practise district-office vocabulary: registers, dispatch, diary numbers and notices.',
      'Attempt full-length timed tests without looking at the keyboard.'
    ],
    faqs: [
      {
        question: 'What typing speed does PPSC ask for Junior Clerk?',
        answer: 'PPSC Junior Clerk (BS-11) advertisements commonly ask for about 25 WPM English typing on computer. The exact requirement is always in your own advertisement at ppsc.gop.pk.'
      },
      {
        question: 'When is the PPSC typing test held?',
        answer: 'For Junior Clerk, the typing test is generally held after the written test for shortlisted candidates. Confirm the schedule in your advertisement and roll number slip.'
      },
      {
        question: 'Is Urdu typing available here for PPSC?',
        answer: 'Not yet. English typing practice is live; Urdu typing is planned as a later phase. Check your advertisement whether your post tests Urdu.'
      },
      {
        question: 'Is TypingWallah affiliated with PPSC?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern at ppsc.gop.pk and in your advertisement.'
      }
    ],
    relatedExams: ['pakistan-fpsc', 'nepal-lok-sewa', 'state-gov']
  },

  'bangladesh-bpsc': {
    id: 'bangladesh-bpsc',
    name: 'Bangladesh BPSC',
    fullName: 'Bangladesh Public Service Commission (BPSC) / Government Computer Operator & Stenotypist Typing Test',
    shortTag: 'BPSC BD',
    slug: 'bangladesh-bpsc',
    conductedBy: 'Bangladesh Public Service Commission (BPSC) and recruiting ministries / departments',
    category: 'international',
    state: 'Bangladesh',
    posts: [
      'Computer Operator',
      'Stenotypist-cum-Computer Operator',
      'Office Assistant-cum-Computer Typist',
      'Data Entry / Control Operator'
    ],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (circular-specific duration, commonly 5-10 Minutes; Bangla typing planned later)',
    overview:
      'Third international country on TypingWallah. Bangladesh government computer personnel circulars commonly ask Computer Operator and Stenotypist-cum-Computer Operator candidates for typing of at least 30 words per minute in English and 25 words per minute in Bangla, with a Standard Aptitude Test in the relevant subject. Office Assistant-cum-Computer Typist posts commonly ask for about 20 WPM in both Bangla and English. Exact speed, duration, shorthand requirement and backspace rules are set in each circular, so always verify your own circular at bpsc.gov.bd and the recruiting department notice. Practice here is English typing; Bangla typing practice is planned later.',
    qualifyingEnglishWpm: 30,
    durationMinutes: 10,
    accuracyRequirement: 'Circular-specific: Computer Operator / Stenotypist commonly 30 WPM English and 25 WPM Bangla; Office Assistant commonly 20 WPM in both; high accuracy expected',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes (site standard evaluation; verify circular rules)',
    passageType: 'Ministry Office Work, Digital Services, District Administration (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://bpsc.gov.bd',
    notificationDate: '2019-01-01',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Computer Operator: English typing at least 30 WPM and Bangla 25 WPM (circular-specific), plus Standard Aptitude Test',
      'Stenotypist-cum-Computer Operator: typing about 30 WPM English / 25 WPM Bangla, plus shorthand as stated in the circular',
      'Office Assistant-cum-Computer Typist: commonly about 20 WPM in Bangla and English',
      'Duration and backspace rules are set by the circular/centre; practise 5 and 10 minutes here',
      'English practice is live here; Bangla typing practice is planned later'
    ],
    instructions: [
      'Read your circular first: post, grade, speed, shorthand and aptitude-test rules come from that notice.',
      'Aim 5 WPM above your post target so examination pressure does not drop you below it.',
      'Practise official English vocabulary: memo numbers, dates, designations and punctuation.',
      'Stenotypist candidates must train shorthand dictation separately; this simulator practises the typing part.'
    ],
    faqs: [
      {
        question: 'What typing speed does a Bangladesh Computer Operator need?',
        answer: 'Government circulars commonly ask for at least 30 WPM in English and 25 WPM in Bangla, with a Standard Aptitude Test. The exact requirement is always in your own circular.'
      },
      {
        question: 'What speed does an Office Assistant-cum-Computer Typist need?',
        answer: 'Office Assistant-cum-Computer Typist circulars commonly ask for about 20 WPM in both Bangla and English. Confirm the figure in your circular before practice.'
      },
      {
        question: 'Is Bangla typing available here for Bangladesh posts?',
        answer: 'Not yet. English typing practice is live; Bangla typing (Bijoy/Avro/Unicode layouts) is planned as a later phase. Your circular will state whether Bangla typing is tested and on which layout.'
      },
      {
        question: 'Is TypingWallah affiliated with BPSC Bangladesh?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern at bpsc.gov.bd and in your recruitment circular.'
      }
    ],
    relatedExams: ['pakistan-fpsc', 'nepal-lok-sewa', 'state-gov']
  },

  'usa-federal-clerk': {
    id: 'usa-federal-clerk',
    name: 'USA Federal Clerk',
    fullName: 'US Federal Clerk-Typist / Office Automation Typing Test (OPM Standard)',
    shortTag: 'USA Federal',
    slug: 'usa-federal-clerk',
    conductedBy: 'US Office of Personnel Management (OPM) standard; hiring federal agencies',
    category: 'international',
    state: 'United States',
    posts: [
      'Clerk-Typist (GS-2 to GS-4)',
      'Office Automation Clerk',
      'Office Automation Assistant',
      'Positions titled (Typing) or (Office Automation)'
    ],
    typingRequired: true,
    skillTestType: 'English Typing Proficiency: 40 WPM on a 5-Minute Sample with Three or Fewer Errors',
    overview:
      'Fourth international country on TypingWallah. The US Office of Personnel Management (OPM) qualification standard for clerical and administrative support positions requires 40 words per minute for Clerk-Typist positions at GS-2 to GS-4 and for Office Automation Clerk and Assistant positions at any grade, measured on a five minute sample with three or fewer errors. Applicants may prove proficiency by a performance test, a certificate from an authorised organisation, or self-certification that an agency may verify; test results and certificates are accepted for three years. Always verify the exact requirement in your USAJobs announcement. Practice here is free and guest-first; it is not an official OPM test or certificate.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: '40 WPM on a 5-minute sample with three or fewer errors (OPM standard)',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, qualified only at >= 40 WPM with three or fewer mistake words in this simulator',
    passageType: 'Federal Office Work, Office Automation, Public Service Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.opm.gov',
    notificationDate: '2026-01-01',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Clerk-Typist GS-2 to GS-4: 40 WPM typing proficiency (OPM standard)',
      'Office Automation Clerk/Assistant at any grade: 40 WPM',
      'Measured on a 5-minute sample with three or fewer errors',
      'Proof by performance test, authorised certificate, or self-certification an agency may verify; results accepted for three years',
      'Exact duties and requirements are in your USAJobs announcement'
    ],
    instructions: [
      'Practise full 5-minute passages; a 1-minute score does not prove the federal standard.',
      'Count errors honestly: three or fewer mistake words is the target, not just 40 WPM.',
      'Aim for 45 clean WPM in practice so test-day nerves do not drop you below 40.',
      'Read your USAJobs announcement for the exact proof the hiring agency accepts.'
    ],
    faqs: [
      {
        question: 'What typing speed does a US federal clerk typist need?',
        answer: 'The OPM standard is 40 words per minute for Clerk-Typist (GS-2 to GS-4) and Office Automation Clerk/Assistant positions, measured on a five minute sample with three or fewer errors.'
      },
      {
        question: 'How can I prove federal typing proficiency?',
        answer: 'OPM allows a performance test, a certificate of proficiency from an authorised organisation, or self-certification that the hiring agency may verify. Test results and certificates are accepted for three years; check your announcement.'
      },
      {
        question: 'Does this practice give me an official certificate?',
        answer: 'No. TypingWallah is an independent free practice simulator, not affiliated with OPM or any federal agency. Use it to train, then follow the proof method in your USAJobs announcement.'
      }
    ],
    relatedExams: ['usa-california', 'bangladesh-bpsc', 'state-gov']
  },

  'usa-california': {
    id: 'usa-california',
    name: 'California Civil Service',
    fullName: 'California Office Assistant (Typing) / Office Technician (Typing) Certificate Test',
    shortTag: 'California',
    slug: 'usa-california',
    conductedBy: 'California Department of Human Resources (CalHR) / CalCareers',
    category: 'international',
    state: 'California, United States',
    posts: [
      'Office Assistant (Typing)',
      'Office Technician (Typing)',
      'Secretary (typing classifications)'
    ],
    typingRequired: true,
    skillTestType: 'English Typing Certificate: 40 WPM, 5-Minute Proctored Test (CalHR)',
    overview:
      'California state civil service typing classifications such as Office Assistant (Typing) and Office Technician (Typing) require the ability to type at not less than 40 words per minute from ordinary manuscript, printed, or typewritten material. CalHR requires a typing certificate from a five minute test proctored in person or virtually, issued within the last four years, with a minimum of 40 WPM. Unproctored or shorter tests are not accepted, so free practice here builds your skill but is not itself an acceptable California typing certificate. Verify the exact requirement in the class specification and job posting on CalCareers.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Minimum 40 WPM on a 5-minute proctored test; certificate honoured for four years (CalHR)',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes (practice evaluation; official proof is a proctored certificate)',
    passageType: 'California State Office Work, Certificates, Public Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://calcareers.ca.gov/CalHRPublic/GeneralInfo/TypingCertification.aspx',
    notificationDate: '2026-01-01',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Office Assistant (Typing) / Office Technician (Typing): not less than 40 WPM',
      'Certificate test must be 5 minutes and proctored in person or virtually',
      'Departments honour certificates issued within the last four years',
      'Unproctored or under-5-minute certificates are not accepted by CalHR',
      'Exact speed is in the class specification on CalCareers'
    ],
    instructions: [
      'Train on full 5-minute passages until 40 WPM is comfortable with a safety margin.',
      'Book a proctored test for the actual certificate; home practice scores are training only.',
      'Check the class specification: some classifications, such as Legal Secretary, ask for a higher speed.',
      'Keep your certificate and note its issue date; it is honoured for four years.'
    ],
    faqs: [
      {
        question: 'What typing speed does California Office Assistant (Typing) need?',
        answer: 'Not less than 40 words per minute from ordinary manuscript, printed, or typewritten material, proved by a typing certificate that meets CalHR requirements.'
      },
      {
        question: 'What makes a California typing certificate acceptable?',
        answer: 'CalHR requires a five minute test, proctored in person or virtually, showing a minimum of 40 WPM, issued within the last four years. Unproctored or shorter tests are not accepted.'
      },
      {
        question: 'Can I use my TypingWallah score as the certificate?',
        answer: 'No. This is free unproctored practice to build skill. For the certificate, take a supervised test through a state agency, job centre, college, or other accepted proctored provider listed for your posting.'
      },
      {
        question: 'Is TypingWallah affiliated with CalHR or CalCareers?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and postings at calcareers.ca.gov.'
      }
    ],
    relatedExams: ['usa-federal-clerk', 'bangladesh-bpsc', 'state-gov']
  },
  'sri-lanka-stenographer': {
    id: 'sri-lanka-stenographer',
    name: 'Sri Lanka Stenographer',
    fullName: 'Sri Lanka Labour Tribunal Stenographer Computer Typewriting Test (Management Assistant Non-Technical Service)',
    shortTag: 'Sri Lanka',
    slug: 'sri-lanka-stenographer',
    conductedBy: 'Ministry of Justice, Prison Affairs and Constitutional Reforms, Sri Lanka (Labour Tribunals)',
    category: 'international',
    state: 'Sri Lanka',
    posts: [
      'Labour Tribunal Stenographer (English Medium)',
      'Labour Tribunal Stenographer (Sinhala Medium)',
      'Labour Tribunal Stenographer (Tamil Medium)',
      'Management Assistant Non-Technical Service'
    ],
    typingRequired: true,
    skillTestType: 'Computer Typewriting Practical Test: English approx. 600 Words in 20 Minutes at 30 WPM (Shorthand Separate)',
    overview:
      'Fifth international country on TypingWallah. This profile follows a verified official gazette pattern instead of a generic country claim: the Ministry of Justice Labour Tribunal Stenographer recruitment notice dated 2 May 2023 sets English computer typewriting at approximately 600 words in 20 minutes at a speed of 30 words per minute, carrying 100 marks with a 40 percent pass mark. The same notice sets Sinhala/Tamil computer typewriting at approximately 400 words in 20 minutes at 20 words per minute, with shorthand tested separately (English 120 WPM dictation for five minutes; Sinhala/Tamil 90 WPM). Practice here is English typewriting with full-length original passages; Sinhala and Tamil typing layouts are planned later. Other Sri Lankan posts, including Management Service Officer and Management Assistant recruitments, set their own rules in each gazette notice, so always verify your own notice before practice.',
    qualifyingEnglishWpm: 30,
    durationMinutes: 20,
    accuracyRequirement: 'English typewriting approx. 600 words in 20 minutes at 30 WPM; practical paper 100 marks, pass mark 40 percent (2023 Labour Tribunal Stenographer notice)',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes (practice evaluation against the 30 WPM / 20-minute benchmark; official marks are awarded by the designated authority)',
    passageType: 'Labour Tribunal Records, Public Administration, Citizen Service (original full-length practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.moj.gov.lk',
    notificationDate: '2023-05-02',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'English computer typewriting: approximately 600 words in 20 minutes at 30 WPM (100 marks, pass mark 40 percent)',
      'Sinhala/Tamil computer typewriting: approximately 400 words in 20 minutes at 20 WPM (100 marks, pass mark 40 percent)',
      'Shorthand is separate: English dictation 120 WPM for five minutes; Sinhala/Tamil dictation 90 WPM for five minutes',
      'Candidates sit the practical test in the same language medium as their application',
      'English practice is live here with full-length passages; Sinhala/Tamil layouts are planned later'
    ],
    instructions: [
      'Practise the full 20 minutes; a short sprint does not prove endurance at 30 WPM.',
      'Aim for 35 clean WPM in practice so the 30 WPM benchmark stays safe under pressure.',
      'Train shorthand dictation separately; this simulator practises computer typewriting.',
      'Verify speed, duration, medium and marks in your own gazette notice; other Sri Lankan posts differ.'
    ],
    faqs: [
      {
        question: 'What is the Sri Lanka Labour Tribunal Stenographer typing pattern?',
        answer: 'In the 2023 Ministry of Justice notice, English computer typewriting is approximately 600 words in 20 minutes at 30 words per minute, carrying 100 marks with a 40 percent pass mark. Sinhala/Tamil typewriting is approximately 400 words in 20 minutes at 20 WPM.'
      },
      {
        question: 'Is shorthand part of this typing test?',
        answer: 'Shorthand is a separate practical subject in that notice: English dictation at 120 WPM for five minutes, and Sinhala/Tamil dictation at 90 WPM for five minutes. This simulator practises the computer typewriting part.'
      },
      {
        question: 'Are Sinhala and Tamil typing available here?',
        answer: 'Not yet. English typewriting practice is live with full-length original passages; Sinhala (Wijesekara/Unicode) and Tamil layouts are planned as a later phase. Your gazette notice states the medium you must sit.'
      },
      {
        question: 'Is TypingWallah affiliated with the Ministry of Justice, Sri Lanka?',
        answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern in your official gazette notice.'
      }
    ],
    relatedExams: ['usa-federal-clerk', 'bangladesh-bpsc', 'state-gov']
  },
  'canada-federal-secretary': {
    id: 'canada-federal-secretary',
    name: 'Canada Federal Secretary',
    fullName: 'Canada Federal Secretary / Clerical Typing Assessment (Government of Canada)',
    shortTag: 'Canada',
    slug: 'canada-federal-secretary',
    conductedBy: 'Government of Canada departments via GC Jobs (Public Service Commission of Canada)',
    category: 'international',
    state: 'Canada',
    posts: ['Secretary (Federal Department)', 'Administrative Assistant', 'Clerical and Regulatory (CR) Support Roles'],
    typingRequired: true,
    skillTestType: 'Secretarial Typing Assessment: Minimum 40 WPM, Maximum 5 Percent Error Rate (5-Minute Practice Format)',
    overview:
      'Sixth international country on TypingWallah. The Government of Canada Secretary classification description (Public Services and Procurement Canada) sets the minimum typing level for all secretaries at forty words per minute with a maximum five percent error rate. Canada has no single national typing exam: each department sets assessment duration and format in its GC Jobs poster, and bilingual positions may also require French typing. Practice here uses a five-minute English format against the 40 WPM / 5 percent error benchmark; French typing practice is planned later. Always verify the exact requirement in your own job poster before practice.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    allowedErrorPercent: 5,
    accuracyRequirement: 'Minimum 40 WPM with maximum 5 percent error rate (Government of Canada Secretary classification description); duration and format set by each GC Jobs poster',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with error rate at or below 5 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Federal Office Correspondence, Records and Citizen Service (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://ont-sat-ths.tpsgc-pwgsc.gc.ca',
    notificationDate: '2025-09-18',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Minimum typing level for secretaries: 40 words per minute, maximum 5 percent error rate',
      'No single national typing exam; each department sets duration and format in its GC Jobs poster',
      'Bilingual positions may also require French typing at the stated level',
      'English 5-minute practice is live here; French typing is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep errors at or below five percent; accuracy is part of the benchmark, not an extra.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify speed, duration, language and format in your own GC Jobs poster; postings differ.'
    ],
    faqs: [
      { question: 'What typing speed does a Canada federal secretary need?', answer: 'The Government of Canada Secretary classification description sets the minimum typing level for all secretaries at forty words per minute with a maximum five percent error rate. Individual job posters can state higher requirements.' },
      { question: 'Is there one official Canada typing exam?', answer: 'No. Departments assess candidates through their own hiring process on GC Jobs, and each poster states the requirement. This page is independent practice against the published 40 WPM / 5 percent error benchmark.' },
      { question: 'Is French typing available here?', answer: 'Not yet. English practice is live; French typing practice is planned as a later phase. Bilingual postings state their language requirement in the poster.' },
      { question: 'Is TypingWallah affiliated with the Government of Canada?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and dates in your official GC Jobs poster.' }
    ],
    relatedExams: ['usa-federal-clerk', 'usa-california', 'sri-lanka-stenographer']
  },
  'uk-nhs-medical-secretary': {
    id: 'uk-nhs-medical-secretary',
    name: 'UK NHS Medical Secretary',
    fullName: 'UK NHS Medical Secretary Typing Assessment (Trust Person Specification)',
    shortTag: 'UK NHS',
    slug: 'uk-nhs-medical-secretary',
    conductedBy: 'Individual NHS trusts via NHS Jobs (no single national test)',
    category: 'international',
    state: 'United Kingdom',
    posts: ['Medical Secretary', 'Pathway Coordinator (Medical Secretary)', 'Medical Secretary Team Leader'],
    typingRequired: true,
    skillTestType: 'Secretarial / Audio Typing Assessment: Trust-Advertised 50-60 WPM (5-Minute Practice Format)',
    overview:
      'Seventh international country on TypingWallah. The United Kingdom has no single national typing exam for medical secretaries: each NHS trust states the required speed in the person specification for the exact post on NHS Jobs. Published advertisements commonly require fifty to sixty words per minute, often with accurate audio typing; some trusts state forty. Practice here uses a five-minute English format against a fifty words per minute benchmark with ninety five percent accuracy; audio typing practice is planned later. Always verify the exact requirement in your own job advertisement before practice.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Trust-advertised typing speed commonly 50-60 WPM (some trusts 40 WPM), often audio typing; practice benchmark here is 50 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM benchmark)',
    passageType: 'Clinic Letters, Patient Records and Healthcare Administration (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.jobs.nhs.uk',
    notificationDate: '2026-01-06',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each NHS trust sets speed and format in its person specification',
      'Published advertisements commonly require 50-60 words per minute, often accurate audio typing',
      'Some trusts state 40 words per minute; senior posts may state 60',
      'English 5-minute copy-typing practice is live here; audio typing is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean words.',
      'Keep accuracy at ninety five percent or better; patient records punish small errors.',
      'Aim for 55 clean WPM in practice so 50 stays safe under assessment pressure.',
      'Verify speed, audio-typing requirement and format in your own NHS Jobs advertisement; trusts differ.'
    ],
    faqs: [
      { question: 'What typing speed does an NHS medical secretary need?', answer: 'It depends on the trust and the post. Published NHS Jobs advertisements commonly require fifty to sixty words per minute, often with accurate audio typing, while some trusts state forty. The person specification for the exact post is the authority.' },
      { question: 'Is there one official UK medical secretary typing exam?', answer: 'No. Each NHS trust assesses candidates through its own recruitment process. This page is independent practice against a fifty words per minute benchmark drawn from published advertisements.' },
      { question: 'Is audio typing available here?', answer: 'Not yet. English copy-typing practice is live; audio typing practice is planned as a later phase. Many advertisements ask for audio typing, so check your own advertisement.' },
      { question: 'Is TypingWallah affiliated with the NHS?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official NHS Jobs advertisement.' }
    ],
    relatedExams: ['uk-police-call-handler', 'canada-federal-secretary', 'usa-federal-clerk']
  },
  'uk-police-call-handler': {
    id: 'uk-police-call-handler',
    name: 'UK Police Call Handler',
    fullName: 'UK Police 999/101 Call Handler Typing Assessment (Force Selection)',
    shortTag: 'UK Police',
    slug: 'uk-police-call-handler',
    conductedBy: 'Individual UK police forces (no single national test)',
    category: 'international',
    state: 'United Kingdom',
    posts: ['999/101 Call Handler', 'Contact Handler', 'Force Control Room Operative'],
    typingRequired: true,
    skillTestType: 'Control Room Typing Assessment: Force-Published 26-35 WPM (5-Minute Practice Format)',
    overview:
      'Seventh international country on TypingWallah. The United Kingdom has no single national typing exam for police call handlers: each force sets its own figure and assessment. Published force requirements commonly range from twenty six to thirty five words per minute, sometimes with a stated accuracy condition, and spelling and punctuation may count against the candidate. Practice here uses a five-minute English format against the top common benchmark of thirty five words per minute with ninety percent accuracy, so training here covers forces that publish a lower figure. Always verify the exact requirement in your own force vacancy notice before practice.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'Force-published typing speed commonly 26-35 WPM, sometimes with an accuracy condition; practice benchmark here is 35 WPM at 90 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 90 percent (practice evaluation against the 35 WPM benchmark)',
    passageType: 'Incident Logs, Control Room Records and Public Safety (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.police.uk',
    notificationDate: '2026-10-03',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each police force sets speed, accuracy and format',
      'Published force requirements commonly range from 26 to 35 words per minute',
      'Some forces add an accuracy condition; spelling and punctuation may count against you',
      'English 5-minute practice at the 35 WPM top benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 35 WPM means about 175 clean words.',
      'Keep accuracy at ninety percent or better; incident logs punish small errors.',
      'Aim for 40 clean WPM in practice so 35 stays safe under assessment pressure.',
      'Verify speed, accuracy condition and format in your own force vacancy notice; forces differ.'
    ],
    faqs: [
      { question: 'What typing speed does a UK police call handler need?', answer: 'It depends on the force. Published requirements commonly range from twenty six to thirty five words per minute, sometimes with a stated accuracy condition. The vacancy notice for the exact force is the authority.' },
      { question: 'Is there one official UK call handler typing exam?', answer: 'No. Each force assesses candidates through its own selection process, which may also include simulations, data entry, or audio typing. This page is independent practice against the top common benchmark of thirty five words per minute.' },
      { question: 'Why practise at 35 WPM if my force asks for less?', answer: 'Training above the published figure builds a safety margin for assessment pressure, and it also covers forces that publish the higher figure if you apply elsewhere.' },
      { question: 'Is TypingWallah affiliated with any police force?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official force vacancy notice.' }
    ],
    relatedExams: ['uk-nhs-medical-secretary', 'canada-federal-secretary', 'usa-federal-clerk']
  },
  'australia-aps-admin': {
    id: 'australia-aps-admin',
    name: 'Australia APS Admin',
    fullName: 'Australia APS Administration Officer Typing Assessment (Agency Selection)',
    shortTag: 'Australia APS',
    slug: 'australia-aps-admin',
    conductedBy: 'Individual Australian Government agencies via APSJobs (no single national test)',
    category: 'international',
    state: 'Australia',
    posts: ['Administration Officer', 'Executive Assistant', 'APS 3-4 Administrative Officer'],
    typingRequired: true,
    skillTestType: 'Administrative Typing Assessment: Agency-Advertised 40-60 WPM Where Tested (5-Minute Practice Format)',
    overview:
      'Eighth international country on TypingWallah. Australia has no single national typing exam for public service administration: most Australian Public Service roles do not test typing at all, and selection usually turns on capabilities and a statement of claims. Where an agency does test typing for administrative or executive assistant roles, published expectations commonly fall between forty and sixty words per minute, and the exact figure is stated in the job information pack on APSJobs. Practice here uses a five-minute English format against a forty words per minute benchmark with ninety five percent accuracy. Always verify the exact requirement in your own job information pack before practice.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Agency-advertised typing speed commonly 40-60 WPM where tested (most APS roles do not test typing); practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Briefs, Minutes, Records and Government Correspondence (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.apsjobs.gov.au',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; most APS roles do not test typing',
      'Where tested, administrative roles commonly expect 40 to 60 words per minute',
      'The exact figure and format are stated in the APSJobs job information pack',
      'English 5-minute practice at the 40 WPM benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; briefs and records punish small errors.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify whether typing is tested at all in your own APSJobs job information pack; agencies differ.'
    ],
    faqs: [
      { question: 'Do APS jobs require a typing test?', answer: 'Most do not. Selection usually focuses on capabilities and a statement of claims. Some administrative, executive assistant, and transcription roles include a typing assessment, and the job information pack on APSJobs says so when it applies.' },
      { question: 'What typing speed do APS administration roles need?', answer: 'Where typing is tested, published expectations commonly fall between forty and sixty words per minute. The job information pack for the exact role is the authority.' },
      { question: 'Is there one official Australia APS typing exam?', answer: 'No. Each agency assesses candidates through its own recruitment process. This page is independent practice against a forty words per minute benchmark drawn from published expectations.' },
      { question: 'Is TypingWallah affiliated with the Australian Public Service?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official APSJobs job information pack.' }
    ],
    relatedExams: ['australia-court-transcription', 'uk-nhs-medical-secretary', 'canada-federal-secretary']
  },
  'australia-court-transcription': {
    id: 'australia-court-transcription',
    name: 'Australia Court Transcription',
    fullName: 'Australia Court Transcription Officer / Audio Reporter Typing Assessment',
    shortTag: 'Australia Court',
    slug: 'australia-court-transcription',
    conductedBy: 'State courts, tribunals and transcription contractors (no single national test)',
    category: 'international',
    state: 'Australia',
    posts: ['Court Transcription Officer', 'Audio Reporter', 'Sound Reporter'],
    typingRequired: true,
    skillTestType: 'Audio Transcription Assessment: Published 50-80 WPM by Employer (5-Minute Copy Practice Format)',
    overview:
      'Eighth international country on TypingWallah. Australia has no single national typing exam for court transcription: each court, tribunal, and contractor sets its own figure. A South Australian Courts Administration Authority Audio Reporter specification asks for seventy to eighty words per minute at ninety eight percent accuracy, a New South Wales Sound Reporter notice asks for a minimum of fifty, and transcription contractors commonly advertise seventy five. The real work is audio based; practice here uses a five-minute English copy format against a seventy words per minute benchmark with ninety eight percent accuracy to build keyboard speed and stamina, and audio typing practice is planned later. Always verify the exact requirement in your own position description before practice.',
    qualifyingEnglishWpm: 70,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-published typing speed 50-80 WPM (South Australia Audio Reporter 70-80 WPM at 98 percent accuracy); practice benchmark here is 70 WPM at 98 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 98 percent (practice evaluation against the 70 WPM benchmark)',
    passageType: 'Verbatim Transcripts, Speaker Labels and Legal Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.iworkfor.sa.gov.au',
    notificationDate: '2023-08-01',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each court, tribunal and contractor sets speed and accuracy',
      'South Australia Audio Reporter specification: 70 to 80 words per minute at 98 percent accuracy',
      'New South Wales Sound Reporter notice: minimum 50 words per minute; contractors commonly 75',
      'English 5-minute copy practice at the 70 WPM benchmark is live here; audio practice planned later'
    ],
    instructions: [
      'Practise the full five minutes; 70 WPM means about 350 clean words.',
      'Keep accuracy at ninety eight percent or better; a dropped negative word can reverse evidence.',
      'Aim for 75 clean WPM in practice so 70 stays safe under assessment pressure.',
      'Verify speed, accuracy and audio format in your own position description; employers differ.'
    ],
    faqs: [
      { question: 'What typing speed does an Australian court transcription officer need?', answer: 'It depends on the employer. A South Australian Audio Reporter specification asks for seventy to eighty words per minute at ninety eight percent accuracy, a New South Wales Sound Reporter notice asks for a minimum of fifty, and contractors commonly advertise seventy five. The position description for the exact role is the authority.' },
      { question: 'Is there one official Australia court transcription typing exam?', answer: 'No. Each court, tribunal, and contractor assesses candidates through its own recruitment process, usually with an audio transcription exercise. This page is independent copy-typing practice against a seventy words per minute benchmark.' },
      { question: 'Is audio typing available here?', answer: 'Not yet. English copy-typing practice is live to build speed and stamina; audio typing practice is planned as a later phase. Real transcription work is audio based, so check your own position description.' },
      { question: 'Is TypingWallah affiliated with any Australian court?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official position description.' }
    ],
    relatedExams: ['australia-aps-admin', 'uk-police-call-handler', 'sri-lanka-stenographer']
  }
  ,
  'philippines-govt-clerk': {
    id: 'philippines-govt-clerk',
    name: 'Philippines Govt Clerk',
    fullName: 'Philippines Government Clerk / Encoder Typing Assessment (Agency Hiring)',
    shortTag: 'Philippines Clerk',
    slug: 'philippines-govt-clerk',
    conductedBy: 'Individual Philippine agencies and local government units (CSC exam itself has no typing module)',
    category: 'international',
    state: 'Philippines',
    posts: ['Clerk', 'Administrative Aide', 'Encoder', 'Data Encoder'],
    typingRequired: true,
    skillTestType: 'Agency Clerical Typing Assessment: Commonly 30-40 WPM Where Tested (5-Minute Practice Format)',
    overview:
      'Ninth international country on TypingWallah. The Philippine Civil Service Examination has no typing module at either professional or sub professional level, so there is no single national typing exam for government clerks. Individual agencies and local government units sometimes test typing during their own hiring for clerk, administrative aide, and encoder posts, and where they do, the usual range is thirty to forty words per minute in English, with data encoders sometimes measured in keystrokes per hour instead. Practice here uses a five minute English format against a thirty five words per minute benchmark with ninety five percent accuracy. Always verify whether typing is tested, and at what speed, in the vacancy notice for your exact post.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'Agency-tested speed commonly 30-40 WPM where tested (CSC exam itself has no typing module); practice benchmark here is 35 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 35 WPM benchmark)',
    passageType: 'Government Records, Frontline Service and Encoding (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://csc.gov.ph',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'The Civil Service Examination itself has no typing module',
      'Agencies and local government units may test typing for clerk and encoder hiring',
      'Where tested, the usual range is 30 to 40 words per minute in English',
      'English 5-minute practice at the 35 WPM benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 35 WPM means about 175 clean words.',
      'Keep accuracy at ninety five percent or better; one wrong digit can reject a record.',
      'Aim for 40 clean WPM in practice so 35 stays safe under assessment pressure.',
      'Verify whether typing is tested at all in your vacancy notice; agencies differ.'
    ],
    faqs: [
      { question: 'Does the Philippine Civil Service Exam have a typing test?', answer: 'No. Neither the professional nor the sub professional Career Service Examination includes typing. Some agencies test typing separately during hiring for clerk and encoder posts.' },
      { question: 'What typing speed do Philippine government clerk posts need?', answer: 'Where an agency tests typing, the usual range is thirty to forty words per minute in English. The vacancy notice for the exact post is the authority.' },
      { question: 'Is there one official Philippines clerk typing exam?', answer: 'No. Each agency and local government unit hires through its own process. This page is independent practice against a thirty five words per minute benchmark.' },
      { question: 'Is TypingWallah affiliated with the Civil Service Commission?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official vacancy notice.' }
    ],
    relatedExams: ['philippines-bpo', 'australia-aps-admin', 'usa-federal-clerk']
  },
  'philippines-bpo': {
    id: 'philippines-bpo',
    name: 'Philippines BPO',
    fullName: 'Philippines BPO / Call Centre Typing Screen (Employer Hiring)',
    shortTag: 'Philippines BPO',
    slug: 'philippines-bpo',
    conductedBy: 'Individual BPO and call centre employers (no single industry standard)',
    category: 'international',
    state: 'Philippines',
    posts: ['Customer Service Representative', 'Chat Support Agent', 'Email Support Agent', 'Data Entry Associate'],
    typingRequired: true,
    skillTestType: 'Employer Typing Screen: Voice 30-35 WPM, Chat/Email 40-50 WPM Commonly (5-Minute Practice Format)',
    overview:
      'Ninth international country on TypingWallah. The Philippines is one of the largest BPO and call centre markets in the world, and a typing screen is a routine step in hiring, but there is no single industry standard and no national BPO typing exam. Each company and each account sets its own passing score. Voice accounts commonly accept thirty to thirty five words per minute, chat and email support commonly ask forty to fifty, and data entry posts state thirty five to fifty with high accuracy. Employer screens are often short, sometimes one to three minutes. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy to build stamina above most entry screens. Always ask the recruiter for the exact speed and test length for your account.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-screened speed commonly 30-35 WPM voice, 40-50 WPM chat/email, 35-50 WPM data entry; practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Customer Support, Chat, Email and Data Entry (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ibpap.org',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single industry standard; each company and account sets its own passing score',
      'Voice accounts commonly accept 30 to 35 words per minute',
      'Chat and email support commonly ask 40 to 50; data entry states 35 to 50',
      'English 5-minute practice at the 40 WPM benchmark is live here; real screens are often shorter'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; quality review counts mistakes.',
      'Aim for 45 clean WPM in practice so 40 stays safe on a busy shift.',
      'Ask the recruiter for the exact speed and test length; accounts differ.'
    ],
    faqs: [
      { question: 'What typing speed do Philippine BPO jobs need?', answer: 'It depends on the account. Voice roles commonly accept thirty to thirty five words per minute, chat and email support commonly ask forty to fifty, and data entry posts state thirty five to fifty with high accuracy.' },
      { question: 'Is there one official Philippines BPO typing exam?', answer: 'No. Each company and account runs its own hiring screen, often one to three minutes. This page is independent practice against a forty words per minute benchmark.' },
      { question: 'How long is a BPO typing test?', answer: 'Employer screens are often short, sometimes one to three minutes. Practising full five minute passages builds stamina so short screens feel easier.' },
      { question: 'Is TypingWallah affiliated with any BPO company?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the exact requirement with your recruiter.' }
    ],
    relatedExams: ['philippines-govt-clerk', 'uk-police-call-handler', 'canada-federal-secretary']
  },
  'uae-admin-document-controller': {
    id: 'uae-admin-document-controller',
    name: 'UAE Admin / Document Controller',
    fullName: 'UAE Administrative Clerk / Document Controller / Typist Typing Assessment (Employer Hiring)',
    shortTag: 'UAE Admin',
    slug: 'uae-admin-document-controller',
    conductedBy: 'Individual UAE federal, emirate and private employers (no single national typing exam)',
    category: 'international',
    state: 'UAE',
    posts: ['Administrative Clerk', 'Document Controller', 'Typist', 'Data Entry Operator', 'PRO Assistant'],
    typingRequired: true,
    skillTestType: 'Employer Clerical Typing Assessment: Commonly 35-50 WPM English Where Tested (5-Minute Practice Format)',
    overview:
      'Tenth international country on TypingWallah. The United Arab Emirates has no single national typing exam for administrative roles, so each federal, emirate and private employer sets its own requirement. Administration and data entry posts commonly ask thirty five to forty five words per minute in English, typist and typing centre posts commonly state forty to fifty, and a small number of premium bilingual listings ask for sixty. Many roles are bilingual and also expect Arabic typing at around thirty words per minute. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy. Arabic typing practice is planned later; English practice is live now, so no Arabic claim is made here. Always verify the exact speed and languages in the advertisement for your post.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-tested speed commonly 35-50 WPM English where tested (no single national typing exam); practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Document Control, Government Transactions and Data Entry (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://u.ae/en',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each employer sets its own requirement',
      'Administration and data entry commonly ask 35 to 45 words per minute in English',
      'Typist and typing centre posts commonly state 40 to 50; premium bilingual listings ask more',
      'English 5-minute practice at the 40 WPM benchmark is live here; Arabic practice is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; one wrong digit can reject a transaction.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify speed and languages in your advertisement; bilingual roles may also test Arabic.'
    ],
    faqs: [
      { question: 'What typing speed do UAE admin and document controller jobs need?', answer: 'It depends on the employer. Administration and data entry posts commonly ask thirty five to forty five words per minute in English, typist posts commonly state forty to fifty, and premium bilingual listings ask for more. The advertisement for the exact post is the authority.' },
      { question: 'Is there one official UAE typing exam?', answer: 'No. Federal, emirate and private employers assess candidates through their own hiring, sometimes with a live test at interview. This page is independent practice against a forty words per minute benchmark.' },
      { question: 'Is Arabic typing available here?', answer: 'Not yet. English practice is live to build speed and stamina; Arabic typing practice is planned as a later phase. Many UAE roles are bilingual, so check whether your post also tests Arabic at around thirty words per minute.' },
      { question: 'Is TypingWallah affiliated with any UAE government body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official advertisement.' }
    ],
    relatedExams: ['philippines-bpo', 'australia-aps-admin', 'usa-federal-clerk']
  },
  'malaysia-spa-pembantu-tadbir': {
    id: 'malaysia-spa-pembantu-tadbir',
    name: 'Malaysia SPA Pembantu Tadbir',
    fullName: 'Malaysia SPA Pembantu Tadbir (Perkeranian/Operasi) / Pembantu Setiausaha Pejabat Typing Practice',
    shortTag: 'Malaysia SPA',
    slug: 'malaysia-spa-pembantu-tadbir',
    conductedBy: 'Suruhanjaya Perkhidmatan Awam (SPA) recruitment; Jabatan Perkhidmatan Awam (JPA) service examination after appointment',
    category: 'international',
    state: 'Malaysia',
    posts: ['Pembantu Tadbir (Perkeranian/Operasi)', 'Pembantu Setiausaha Pejabat', 'Setiausaha Pejabat', 'Pegawai Khidmat Pelanggan'],
    typingRequired: true,
    skillTestType: 'No SPA Typing Speed to Apply; JPA Service Exam Transcript 20 WPM, Max 4 Percent Errors (5-Minute Practice Format)',
    overview:
      'Eleventh international country on TypingWallah. Honest pattern first: the Public Service Commission of Malaysia does not set a typing speed to apply for Pembantu Tadbir or Pembantu Setiausaha Pejabat, so there is no official SPA typing cutoff to clear at application. Typing is tested after appointment instead: the JPA service examination for Pembantu Setiausaha Pejabat asks candidates to take notes at thirty words per minute and type the transcript at twenty words per minute with at most four percent errors, senior secretaries take faster notes, and Pembantu Tadbir takes the ISAC computer competency test. Clerical employers commonly expect functional typing around thirty to forty words per minute in Bahasa Melayu and English. Practice here uses a five minute format in both languages against a thirty words per minute benchmark with ninety six percent accuracy, above the transcript figure so a safety margin exists. Bahasa Melayu uses the Latin alphabet on a standard QWERTY keyboard, so both languages are live here now. Always verify the requirement in your advertisement and service examination syllabus.',
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: 'SPA sets no typing speed to apply; JPA service exam transcript 20 WPM with at most 4 percent errors; practice benchmark here is 30 WPM at 96 percent accuracy',
    allowedErrorPercent: 4,
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 96 percent (practice evaluation against the 30 WPM benchmark; JPA transcript allows at most 4 percent errors)',
    passageType: 'Bahasa Melayu and English Official Letters, Minutes and Counter Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.spa.gov.my',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'SPA sets no typing speed to apply for Pembantu Tadbir / Pembantu Setiausaha Pejabat',
      'JPA service exam: notes 30 WPM, transcript typing 20 WPM, at most 4 percent errors',
      'Pembantu Tadbir takes the ISAC computer competency test after appointment',
      'Bahasa Melayu + English 5-minute practice at the 30 WPM / 96 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes in both languages; 30 WPM means about 150 clean words.',
      'Keep errors at four percent or less, matching the JPA transcript allowance.',
      'Aim for 35 clean WPM in practice so 30 stays safe under examination pressure.',
      'Verify the requirement in your advertisement and service examination syllabus.'
    ],
    faqs: [
      { question: 'What typing speed does Malaysia SPA require for Pembantu Tadbir?', answer: 'None at application. SPA does not set a typing speed to apply for Pembantu Tadbir or Pembantu Setiausaha Pejabat. Typing is assessed after appointment through the JPA service examination and computer competency tests, so this page is preparation, not an application gate.' },
      { question: 'What does the JPA service examination ask?', answer: 'For Pembantu Setiausaha Pejabat, candidates take notes at thirty words per minute and type the transcript at twenty words per minute with at most four percent errors. Senior secretaries take faster notes, and Pembantu Tadbir takes the ISAC computer test.' },
      { question: 'Is Bahasa Melayu typing available here?', answer: 'Yes. Bahasa Melayu uses the Latin alphabet on a standard QWERTY keyboard, so three original Bahasa Melayu passages and three English passages are live here, free and without login.' },
      { question: 'Is TypingWallah affiliated with SPA or JPA?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official advertisement and syllabus.' }
    ],
    relatedExams: ['uae-admin-document-controller', 'philippines-govt-clerk', 'bangladesh-bpsc']
  },
  'south-africa-dpsa-admin': {
    id: 'south-africa-dpsa-admin',
    name: 'South Africa DPSA Admin Clerk / Data Capturer',
    fullName: 'South Africa DPSA Administration Clerk / Data Capturer Typing Practice',
    shortTag: 'South Africa DPSA',
    slug: 'south-africa-dpsa-admin',
    conductedBy: 'Department of Public Service and Administration (DPSA) vacancy circulars; each department sets its own advert requirements',
    category: 'international',
    state: 'South Africa',
    posts: ['Administration Clerk', 'Data Capturer', 'Registry Clerk', 'Office Assistant'],
    typingRequired: true,
    skillTestType: 'Advert-Set Typing Speed, Commonly 35-55 WPM Where Printed (5-Minute Practice Format)',
    overview:
      'Twelfth international country on TypingWallah. Honest pattern first: South Africa has no single national typing examination for administration clerk or data capturer posts. Vacancies appear in the weekly DPSA public service circular and each advert states its own requirements, so one post may print a typing speed, another may test computer literacy during selection, and another may ask for a supervised typing certificate. Where a figure is printed, administration work commonly sits around thirty five to forty five words per minute and data capturing adverts can demand more, up to about fifty five, because volume is the point of the post. An online practice score is preparation only and is not a supervised certificate. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy. Afrikaans and isiZulu practice are planned later; English practice is live now, so no claim is made for those languages yet. Always verify the speed, certificate, reference number, and closing date in the official circular for your exact post.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Advert-set speed commonly 35-55 WPM where printed (no single national typing exam); practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Administration, Registers and Data Capturing Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.dpsa.gov.za',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each DPSA advert sets its own requirement',
      'Administration commonly 35 to 45 WPM where printed; data capturing can demand up to about 55 WPM',
      'Some posts ask for a supervised typing certificate; an online practice score is not that certificate',
      'English 5-minute practice at the 40 WPM benchmark is live here; Afrikaans and isiZulu are planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; one wrong identity digit can break a record.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify speed, certificate, reference number, and closing date in your official circular.'
    ],
    faqs: [
      { question: 'What typing speed do South Africa admin clerk and data capturer jobs need?', answer: 'It depends on the advert. There is no single national typing examination; administration posts commonly print around thirty five to forty five words per minute where a figure is stated, and data capturing adverts can demand more. The official circular for the exact post is the authority.' },
      { question: 'Does this practice give me a typing certificate?', answer: 'No. Some posts ask for a supervised typing certificate, and an online practice score is not that certificate. This page builds the real skill before assessment; obtain any required certificate through the supervised route named in your advert.' },
      { question: 'Is Afrikaans or isiZulu typing available here?', answer: 'Not yet. English practice is live to build speed and stamina; Afrikaans and isiZulu practice are planned as a later phase, so no claim is made for them here.' },
      { question: 'Is TypingWallah affiliated with DPSA?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in the official vacancy circular.' }
    ],
    relatedExams: ['south-africa-ocj-court-typist', 'malaysia-spa-pembantu-tadbir', 'philippines-govt-clerk']
  },
  'south-africa-ocj-court-typist': {
    id: 'south-africa-ocj-court-typist',
    name: 'South Africa OCJ Court Typist',
    fullName: 'South Africa Office of the Chief Justice (OCJ) Typist Typing Practice',
    shortTag: 'South Africa OCJ',
    slug: 'south-africa-ocj-court-typist',
    conductedBy: 'Office of the Chief Justice (OCJ), advertised through DPSA public service vacancy circulars',
    category: 'international',
    state: 'South Africa',
    posts: ['Typist (High Court Divisions)', 'Court Typist', 'Administration Clerk (Court)'],
    typingRequired: true,
    skillTestType: 'Advert-Printed 35 WPM Typing, Grade 12, Court Orders and Documents (5-Minute Practice Format)',
    overview:
      'Twelfth international country on TypingWallah, second South African profile. Office of the Chief Justice typist adverts repeatedly ask for a Grade Twelve certificate and a typing speed of thirty five words per minute, together with computer literacy in Microsoft Office, knowledge of legal terminology, and an understanding of court procedures and rules. The work is typing court orders, court documents, and reports exactly as directed, and some posts also mention dictaphone typing. Names, case numbers, and dates must match the court file, because parties and officials act on these documents afterwards. Practice here uses a five minute English format against the advert printed thirty five words per minute figure with ninety five percent accuracy, and training a little faster builds a margin for dense legal text. An online practice score is preparation only, not a supervised certificate. Always verify the requirement, reference number, and closing date in the official circular for your exact post.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'OCJ Typist adverts repeatedly print 35 WPM with Grade 12; practice benchmark here is 35 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the advert printed 35 WPM figure)',
    passageType: 'Court Orders, Legal Documents and Dictaphone Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.dpsa.gov.za',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'OCJ Typist adverts repeatedly print Grade 12 plus typing at 35 words per minute',
      'Work: court orders, court documents and reports; some posts mention dictaphone typing',
      'Legal terminology, court procedures, and Microsoft Office literacy are also required',
      'English 5-minute practice at the 35 WPM figure is live here'
    ],
    instructions: [
      'Practise the full five minutes; 35 WPM means about 175 clean words.',
      'Keep accuracy at ninety five percent or better; names and case numbers must match the file.',
      'Aim for 40 clean WPM in practice so 35 stays safe on dense legal text.',
      'Verify requirement, reference number, and closing date in your official circular.'
    ],
    faqs: [
      { question: 'What typing speed does the OCJ Typist post require?', answer: 'Recent Office of the Chief Justice adverts repeatedly print thirty five words per minute, together with a Grade Twelve certificate, computer literacy, legal terminology, and knowledge of court procedures. The circular for the exact post is the authority.' },
      { question: 'What does a court typist actually type?', answer: 'Court orders, court documents, and reports, typed exactly as directed from endorsements on the court file. Some posts also mention dictaphone typing, turning recorded speech into a clean typed record.' },
      { question: 'Does this practice give me a typing certificate?', answer: 'No. This is independent practice against the advert printed figure. If your advert asks for a supervised certificate, obtain it through the supervised route named there.' },
      { question: 'Is TypingWallah affiliated with the OCJ or DPSA?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in the official vacancy circular.' }
    ],
    relatedExams: ['south-africa-dpsa-admin', 'australia-court-transcription', 'uk-nhs-medical-secretary']
  },
  'singapore-public-service-admin': {
    id: 'singapore-public-service-admin',
    name: 'Singapore Public Service Admin Support',
    fullName: 'Singapore Public Service Corporate / Admin Support Officer Typing Practice',
    shortTag: 'Singapore Admin',
    slug: 'singapore-public-service-admin',
    conductedBy: 'Singapore Public Service agencies recruiting through Careers@Gov; each agency sets its own requirements',
    category: 'international',
    state: 'Singapore',
    posts: ['Corporate Support Officer', 'Admin Support Officer', 'Executive (Admin)', 'Personal Assistant'],
    typingRequired: true,
    skillTestType: 'Agency-Set Requirements, MS Office Proficiency, No Centralised Typing Exam (5-Minute Practice Format)',
    overview:
      'Thirteenth international country on TypingWallah. Honest pattern first: Singapore has no centralised typing examination for public service admin support roles. Recruitment runs through the Careers@Gov portal and each ministry or statutory board states its own requirements, so adverts ask for proficiency in Microsoft Office, meticulous records management, good written English, and the ability to handle confidential files, while a typing speed figure is usually not printed. Employers in Singapore commonly expect admin support officers to type around forty to fifty words per minute, because diaries, minutes, emails, and registers fill the working day. Specialist Hansard and court stenotype speeds are shorthand, not keyboard typing, and are never claimed here. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy. Mandarin, Malay, and Tamil practice are planned later; English, the working language of the public service, is live now. Always verify the requirements and closing date in the official Careers@Gov posting for your exact role.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No centralised typing exam; agency-set requirements via Careers@Gov, admin employers commonly expect 40-50 WPM; practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Public Service Administration, Records and Correspondence (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.careers.gov.sg',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No centralised typing exam; each agency sets requirements on Careers@Gov',
      'Adverts ask MS Office proficiency, records management, and good written English',
      'Admin employers commonly expect 40 to 50 WPM; Hansard stenotype is not keyboard typing',
      'English 5-minute practice at the 40 WPM benchmark is live here; Mandarin, Malay, and Tamil are planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; records and registers must be exact.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify requirements and closing date in your official Careers@Gov posting.'
    ],
    faqs: [
      { question: 'Is there a Singapore public service typing test?', answer: 'There is no centralised typing examination for admin support roles. Agencies recruit through Careers@Gov and set their own requirements, usually Microsoft Office proficiency, records management, and good written English. The posting for the exact role is the authority.' },
      { question: 'What typing speed do Singapore admin jobs expect?', answer: 'Admin support employers commonly expect around forty to fifty words per minute. Practice here uses forty words per minute at ninety five percent accuracy as the entry benchmark, with training a little faster for margin.' },
      { question: 'Is Mandarin, Malay, or Tamil typing available here?', answer: 'Not yet. English practice is live, as English is the working language of the public service; Mandarin, Malay, and Tamil practice are planned as a later phase, so no claim is made for them here.' },
      { question: 'Is TypingWallah affiliated with the Singapore Public Service?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in the official Careers@Gov posting.' }
    ],
    relatedExams: ['singapore-banking-customer-ops', 'malaysia-spa-pembantu-tadbir', 'south-africa-dpsa-admin']
  },
  'singapore-banking-customer-ops': {
    id: 'singapore-banking-customer-ops',
    name: 'Singapore Banking / Customer Operations',
    fullName: 'Singapore Banking Operations and Customer Service Typing Practice',
    shortTag: 'Singapore Banking',
    slug: 'singapore-banking-customer-ops',
    conductedBy: 'Banks, insurers, and customer service employers in Singapore; each employer sets its own screening',
    category: 'international',
    state: 'Singapore',
    posts: ['Banking Operations Officer', 'Customer Service Officer', 'Live Chat Support', 'Data Entry Officer'],
    typingRequired: true,
    skillTestType: 'Employer-Screened Typing, Commonly 50-60 WPM Preferred (5-Minute Practice Format)',
    overview:
      'Thirteenth international country on TypingWallah, second Singapore profile. Banking operations and customer service employers in Singapore commonly prefer typing speeds of fifty to sixty words per minute, because transaction queues, case notes, live chats, and email replies reward officers who can think and type at the same time. There is no single industry typing examination, and each bank, insurer, or service centre sets its own screening, so the job posting for the exact role is the authority. The work is volume with precision: names, account numbers, amounts, and value dates must be keyed exactly, and a customer in a live chat must receive a clear, polite, correct reply without a long silence. Practice here uses a five minute English format against a fifty words per minute benchmark with ninety five percent accuracy, the lower edge of the preferred range, and training toward fifty five builds a margin for dense numbers. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official posting for your exact role.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-screened, banking and customer support commonly prefer 50-60 WPM (no single industry exam); practice benchmark here is 50 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM benchmark)',
    passageType: 'Banking Operations, Live Chat and Customer Service Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.careers.gov.sg',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single industry typing exam; each employer sets its own screening',
      'Banking operations and customer support commonly prefer 50 to 60 WPM',
      'Amounts, account numbers, and dates must be exact; chat replies must stay polite and clear',
      'English 5-minute practice at the 50 WPM benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean words.',
      'Keep accuracy at ninety five percent or better; amounts and account numbers must match.',
      'Aim for 55 clean WPM in practice so 50 stays safe in live chat volume.',
      'Verify the requirement in the official posting for your exact role.'
    ],
    faqs: [
      { question: 'What typing speed do Singapore banking and customer service jobs prefer?', answer: 'Employers commonly prefer fifty to sixty words per minute for banking operations, live chat, and customer support, because queues reward fast accurate keyboards. Each employer sets its own screening, so the posting is the authority.' },
      { question: 'Is there one Singapore banking typing examination?', answer: 'No. There is no single industry typing examination; banks, insurers, and service centres screen candidates their own way. This page builds the real skill against the commonly preferred range.' },
      { question: 'Does this practice give me a certificate?', answer: 'No. This is independent practice against the employer-preferred range. If an employer asks for a supervised test, that screening happens through their own process.' },
      { question: 'Is TypingWallah affiliated with any Singapore bank?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official job posting.' }
    ],
    relatedExams: ['singapore-public-service-admin', 'philippines-bpo', 'uae-admin-document-controller']
  },
  'ireland-public-service-clerical': {
    id: 'ireland-public-service-clerical',
    name: 'Ireland Public Service Clerical Officer',
    fullName: 'Ireland Public Service Clerical Officer Typing Practice',
    shortTag: 'Ireland Clerical',
    slug: 'ireland-public-service-clerical',
    conductedBy: 'Public Appointments Service competitions through publicjobs.ie; each competition booklet sets its own stages',
    category: 'international',
    state: 'Ireland',
    posts: ['Clerical Officer', 'Staff Officer (Admin)', 'Local Authority Clerical', 'Public Agency Admin'],
    typingRequired: true,
    skillTestType: 'No National Typing Standard, Aptitude Tests + Interview in Clerical Competitions (5-Minute Practice Format)',
    overview:
      'Fourteenth international country on TypingWallah. Honest pattern first: Ireland has no national typing standard, and Public Appointments Service Clerical Officer competitions advertised through publicjobs generally use online aptitude tests followed by interview, so a typing test is not a standard part of the clerical competition. Some specialist posts may check keyboard skills, and every competition booklet states its own stages, so the booklet for your exact competition is always the authority. The daily clerical work still rewards a fast accurate keyboard: drafting letters, updating registers, processing applications, organising meetings, and answering public enquiries. Where Irish clerical and admin employers do check typing, expectations commonly sit between thirty five and fifty words per minute. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy, with Irish English spelling in the passages. Irish (Gaeilge) practice is planned later and is never claimed here; English copy practice is live now. Always verify the stages and closing date in your official publicjobs competition booklet.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No national typing standard; clerical competitions generally use aptitude tests and interview, employers commonly expect 35-50 WPM where typing is checked; practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Public Service Administration, Records and Correspondence (original practice passages, Irish English spelling)',
    freeOrPro: 'free',
    officialSource: 'https://www.publicjobs.ie',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No national typing standard; clerical competitions generally use aptitude tests and interview',
      'Each publicjobs competition booklet sets its own stages and is the authority',
      'Clerical employers commonly expect 35 to 50 WPM where typing is checked',
      'English 5-minute practice at the 40 WPM benchmark is live here; Irish (Gaeilge) is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; registers and letters must be exact.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify the stages and closing date in your official publicjobs competition booklet.'
    ],
    faqs: [
      { question: 'Is there an Ireland clerical officer typing test?', answer: 'A typing test is not a standard part of the Clerical Officer competition, which generally uses online aptitude tests and interview through the Public Appointments Service. Some specialist posts may check keyboard skills, and your competition booklet is the authority.' },
      { question: 'What typing speed do Irish clerical jobs expect?', answer: 'Where typing is checked, clerical and admin employers commonly expect around thirty five to fifty words per minute. Practice here uses forty words per minute at ninety five percent accuracy as the benchmark, with training a little faster for margin.' },
      { question: 'Is Irish (Gaeilge) typing available here?', answer: 'Not yet. English copy practice with Irish English spelling is live now; Irish (Gaeilge) practice is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with the Public Appointments Service?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify stages and requirements in the official publicjobs competition booklet.' }
    ],
    relatedExams: ['ireland-hse-medical-legal-secretary', 'uk-nhs-medical-secretary', 'singapore-public-service-admin']
  },
  'ireland-hse-medical-legal-secretary': {
    id: 'ireland-hse-medical-legal-secretary',
    name: 'Ireland HSE Medical / Legal Secretary',
    fullName: 'Ireland HSE Medical Secretary and Legal Secretary Typing Practice',
    shortTag: 'Ireland Secretary',
    slug: 'ireland-hse-medical-legal-secretary',
    conductedBy: 'HSE hospitals, health service employers, and solicitor firms in Ireland; each employer sets its own expectation',
    category: 'international',
    state: 'Ireland',
    posts: ['Medical Secretary', 'Legal Secretary', 'Clinic Secretary', 'Dictation Typist'],
    typingRequired: true,
    skillTestType: 'Employer-Set Audio Typing, Commonly 50-60+ WPM (5-Minute Copy Practice Format)',
    overview:
      'Fourteenth international country on TypingWallah, second Ireland profile. Medical secretary employers in the Irish health service and legal secretary employers in solicitor firms commonly expect audio typing around fifty to sixty or more words per minute, because clinic letters, referral letters, briefs, and contracts arrive as dictation in volume and cannot wait. There is no national typing examination for these roles, and each hospital, health service employer, or firm sets its own expectation, so the job specification for the exact post is the authority. Accuracy carries real weight: a wrong drug name, a transposed date, or a figure in euro copied incorrectly can harm a patient journey or a client matter. Practice here uses a five minute English copy format against a fifty words per minute benchmark with ninety five percent accuracy, the lower edge of the commonly expected audio range, and training toward fifty five builds a margin for dense terminology. Audio practice is planned as a later phase and is never claimed as live today; copy practice builds the keyboard half of the skill now. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official specification for your exact post.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-set audio typing commonly 50-60+ WPM (no national exam); practice benchmark here is 50 WPM copy typing at 95 percent accuracy, audio planned later',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM benchmark)',
    passageType: 'Medical Clinic Letters and Legal Documents (original practice passages, Irish English spelling)',
    freeOrPro: 'free',
    officialSource: 'https://www.publicjobs.ie',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No national typing exam; each employer sets its own expectation',
      'Medical and legal secretary audio typing commonly 50 to 60 or more WPM',
      'Drug names, dates, party names, and euro figures must be exact',
      'English 5-minute copy practice at the 50 WPM benchmark is live here; audio practice is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean words.',
      'Keep accuracy at ninety five percent or better; names, dates, and figures must match.',
      'Aim for 55 clean WPM in practice so 50 stays safe with dense terminology.',
      'Verify the requirement in the official specification for your exact post.'
    ],
    faqs: [
      { question: 'What typing speed do Irish medical and legal secretary jobs expect?', answer: 'Employers commonly expect audio typing around fifty to sixty or more words per minute, set by the hospital, health service employer, or firm for the exact post. Practice here uses fifty words per minute copy typing at ninety five percent accuracy as the floor benchmark.' },
      { question: 'Is there one Ireland secretary typing examination?', answer: 'No. There is no national typing examination for medical or legal secretary roles; each employer sets its own expectation and any assessment of its own. This page builds the real keyboard skill against the commonly expected range.' },
      { question: 'Is audio typing practice available here?', answer: 'Not yet. Copy practice is live now and builds speed and accuracy on medical and legal vocabulary; audio practice is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with the HSE?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official job specification.' }
    ],
    relatedExams: ['ireland-public-service-clerical', 'uk-nhs-medical-secretary', 'australia-court-transcription']
  },
  'new-zealand-public-service-admin': {
    id: 'new-zealand-public-service-admin',
    name: 'New Zealand Public Service Admin',
    fullName: 'New Zealand Public Service Administrator Typing Practice',
    shortTag: 'NZ Admin',
    slug: 'new-zealand-public-service-admin',
    conductedBy: 'Ministries, Crown entities, councils and Health New Zealand recruit separately; roles advertised on NZ Government Jobs (jobs.govt.nz)',
    category: 'international',
    state: 'New Zealand',
    posts: ['Administrator', 'Office Support', 'Team Support', 'Council Admin Officer'],
    typingRequired: true,
    skillTestType: 'No National Typing Test, Agency and Recruiter Set (5-Minute Practice Format)',
    overview:
      'Fifteenth international country on TypingWallah. Honest pattern first: New Zealand has no national typing test. Ministries, Crown entities, councils and Te Whatu Ora (Health New Zealand) recruit for themselves, public sector roles appear on NZ Government Jobs, and any skills test is stated in the position description for the exact role, so that document is always the authority. Recruitment agencies commonly run a short online typing and data entry exercise for shortlisted applicants. The daily admin work still rewards a fast accurate keyboard: drafting letters, updating registers, organising meetings, processing applications, and answering public enquiries. Where New Zealand admin and office support employers do check typing, expectations commonly sit between forty and fifty five words per minute. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy, with New Zealand English spelling in the passages. Te reo Maori practice is planned later and is never claimed here; English copy practice is live now. Always verify the requirement and closing date in your official position description on NZ Government Jobs.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No national typing test; each agency sets its own requirement in the position description, admin employers commonly look for 40-55 WPM where typing is checked; practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Public Service Administration, Records and Correspondence (original practice passages, New Zealand English spelling)',
    freeOrPro: 'free',
    officialSource: 'https://www.jobs.govt.nz',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No national typing test; each agency sets its own requirement',
      'Position description on NZ Government Jobs is the authority for your role',
      'Admin and office support employers commonly look for 40 to 55 WPM where typing is checked',
      'English 5-minute practice at the 40 WPM benchmark is live here; te reo Maori is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; registers and letters must be exact.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify the requirement and closing date in your official position description.'
    ],
    faqs: [
      { question: 'Is there a New Zealand public service typing test?', answer: 'There is no national typing test. Each ministry, Crown entity, council and health entity recruits separately, and any skills test is stated in the position description on NZ Government Jobs. Recruitment agencies commonly run a short online typing and data entry exercise for shortlisted applicants.' },
      { question: 'What typing speed do New Zealand admin jobs expect?', answer: 'Where typing is checked, admin and office support employers commonly look for around forty to fifty five words per minute. Practice here uses forty words per minute at ninety five percent accuracy as the benchmark, with training a little faster for margin.' },
      { question: 'Is te reo Maori typing available here?', answer: 'Not yet. English copy practice with New Zealand English spelling is live now; te reo Maori practice is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with the New Zealand Government?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official position description on NZ Government Jobs.' }
    ],
    relatedExams: ['new-zealand-health-medical-secretary', 'australia-aps-admin', 'ireland-public-service-clerical']
  },
  'new-zealand-health-medical-secretary': {
    id: 'new-zealand-health-medical-secretary',
    name: 'New Zealand Health Medical Secretary',
    fullName: 'New Zealand Health Medical Secretary and Transcriptionist Typing Practice',
    shortTag: 'NZ Medical Secretary',
    slug: 'new-zealand-health-medical-secretary',
    conductedBy: 'Health New Zealand (Te Whatu Ora) hospitals and health employers; each position description sets its own expectation',
    category: 'international',
    state: 'New Zealand',
    posts: ['Medical Secretary', 'Clinical Administration Support', 'Transcriptionist', 'Clinic Secretary'],
    typingRequired: true,
    skillTestType: 'Employer-Set Typing, Advert-Printed 50-60 WPM Examples (5-Minute Copy Practice Format)',
    overview:
      'Fifteenth international country on TypingWallah, second New Zealand profile. Health New Zealand medical secretary and clinical administration employers print real typing expectations in their position descriptions. A Clinical Administration Support role at Nelson Hospital called a typing speed of fifty words per minute or more essential, with a computer skills assessment for preferred applicants. A Medical Secretary position description at Palmerston North Hospital asked for proven keyboard skills of at least sixty words per minute with ninety five percent accuracy, or the ability to reach that standard within three months. There is no national medical secretary typing examination in New Zealand, and each hospital or health employer sets its own expectation, so the position description for your exact role is the authority. Accuracy carries real weight: a wrong medicine name, a transposed date, or a letter sent to the wrong address can harm a patient journey. Practice here uses a five minute English copy format against a fifty words per minute benchmark with ninety five percent accuracy, the lower printed example, and training toward fifty five builds a margin for dense terminology. Audio practice is planned as a later phase and is never claimed as live today; copy practice builds the keyboard half of the skill now. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official position description for your exact role.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'No national exam; advert-printed examples include 50 WPM or more essential (Nelson Hospital) and at least 60 WPM at 95 percent accuracy (Palmerston North Hospital); practice benchmark here is 50 WPM copy typing at 95 percent accuracy, audio planned later',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM benchmark)',
    passageType: 'Medical Clinic Letters and Transcription (original practice passages, New Zealand English spelling)',
    freeOrPro: 'free',
    officialSource: 'https://www.jobs.govt.nz',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No national typing exam; each employer sets its own expectation',
      'Advert-printed examples: 50 WPM or more essential, and at least 60 WPM at 95 percent accuracy',
      'Medicine names, dates, record numbers and addresses must be exact',
      'English 5-minute copy practice at the 50 WPM benchmark is live here; audio practice is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean words.',
      'Keep accuracy at ninety five percent or better; names, dates and figures must match.',
      'Aim for 55 clean WPM in practice so 50 stays safe with dense terminology.',
      'Verify the requirement in the official position description for your exact role.'
    ],
    faqs: [
      { question: 'What typing speed do New Zealand medical secretary jobs expect?', answer: 'Printed Health New Zealand examples include fifty words per minute or more as an essential skill for clinical administration support, and at least sixty words per minute with ninety five percent accuracy for a medical secretary role. Practice here uses fifty words per minute copy typing at ninety five percent accuracy as the floor benchmark.' },
      { question: 'Is there one New Zealand medical secretary typing examination?', answer: 'No. There is no national typing examination for medical secretary roles; each hospital or health employer sets its own expectation in the position description. This page builds the real keyboard skill against the printed range.' },
      { question: 'Is audio typing practice available here?', answer: 'Not yet. Copy practice is live now and builds speed and accuracy on medical vocabulary; audio practice is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with Health New Zealand?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official position description on NZ Government Jobs.' }
    ],
    relatedExams: ['new-zealand-public-service-admin', 'uk-nhs-medical-secretary', 'ireland-hse-medical-legal-secretary']
  },
  'saudi-admin-data-entry': {
    id: 'saudi-admin-data-entry',
    name: 'Saudi Arabia Admin / Data Entry',
    fullName: 'Saudi Arabia Administrator and Data Entry Typing Practice',
    shortTag: 'Saudi Admin',
    slug: 'saudi-admin-data-entry',
    conductedBy: 'Ministries, municipalities, universities and employers recruit separately; public roles announced on Jadarat (jadarat.sa), each advertisement sets its own requirement',
    category: 'international',
    state: 'Saudi Arabia',
    posts: ['Administrator', 'Data Entry Operator', 'Office Support', 'Records Clerk'],
    typingRequired: true,
    skillTestType: 'No Published National Typing Standard, Employer-Expected (5-Minute Practice Format)',
    overview:
      'Sixteenth international country on TypingWallah. Honest pattern first: no published national typing speed standard was verified for Saudi admin and data entry roles, so the job advertisement for your exact post is always the authority. Jadarat is the unified national employment platform where many public sector opportunities are announced, and each advertisement states its own requirements, qualifications, and closing date. The daily admin work still rewards a fast accurate keyboard: drafting letters, updating registers, organising meetings, processing applications, and answering public enquiries in Riyadh, Jeddah, Dammam, and smaller cities. Where employers do check typing, admin and data entry expectations commonly sit between thirty five and forty words per minute, with an English baseline around forty and accuracy of ninety five percent or better. Competitor and SEO site numbers conflict with each other and are never presented here as an official cutoff. Practice here uses a five minute English format against a forty words per minute benchmark with ninety five percent accuracy. Arabic typing with right to left text and the Arabic keyboard layout is planned as a later phase and is never claimed here; English copy practice is live now. Always verify the requirement and closing date in your official job advertisement.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No published national typing standard verified; each advertisement sets its own requirement, admin and data entry employers commonly expect 35-40 WPM with 95 percent accuracy; practice benchmark here is 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM benchmark)',
    passageType: 'Administration, Records and Correspondence (original practice passages, Saudi workplace context)',
    freeOrPro: 'free',
    officialSource: 'https://jadarat.sa',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No published national typing standard verified; each advertisement sets its own requirement',
      'Job advertisement, including on Jadarat, is the authority for your role',
      'Admin and data entry employers commonly expect 35 to 40 WPM with 95 percent accuracy where typing is checked',
      'English 5-minute practice at the 40 WPM benchmark is live here; Arabic typing is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words.',
      'Keep accuracy at ninety five percent or better; registers and letters must be exact.',
      'Aim for 45 clean WPM in practice so 40 stays safe under assessment pressure.',
      'Verify the requirement and closing date in your official job advertisement.'
    ],
    faqs: [
      { question: 'Is there a Saudi Arabia government typing test?', answer: 'No published national typing speed standard was verified for admin and data entry roles. Ministries, municipalities, universities, and employers recruit separately, public opportunities are announced on platforms such as Jadarat, and each advertisement states its own requirements. That advertisement is the authority for your post.' },
      { question: 'What typing speed do Saudi admin jobs expect?', answer: 'Where typing is checked, admin and data entry employers commonly expect around thirty five to forty words per minute with accuracy of ninety five percent or better. Practice here uses forty words per minute at ninety five percent accuracy as the benchmark, with training a little faster for margin.' },
      { question: 'Is Arabic typing available here?', answer: 'Not yet. English copy practice is live now; Arabic typing with right to left text and the Arabic keyboard layout is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with Jadarat or the Saudi Government?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official job advertisement.' }
    ],
    relatedExams: ['saudi-bilingual-secretary-document-controller', 'uae-admin-document-controller', 'new-zealand-public-service-admin']
  },
  'saudi-bilingual-secretary-document-controller': {
    id: 'saudi-bilingual-secretary-document-controller',
    name: 'Saudi Bilingual Secretary / Document Controller',
    fullName: 'Saudi Arabia Bilingual Secretary and Document Controller Typing Practice',
    shortTag: 'Saudi Secretary',
    slug: 'saudi-bilingual-secretary-document-controller',
    conductedBy: 'Government entities, project companies and employers recruit separately; each advertisement sets its own expectation',
    category: 'international',
    state: 'Saudi Arabia',
    posts: ['Bilingual Secretary', 'Document Controller', 'Executive Secretary', 'Project Secretary'],
    typingRequired: true,
    skillTestType: 'Employer-Expected Bilingual Typing, English Copy Practice Live (5-Minute Practice Format)',
    overview:
      'Sixteenth international country on TypingWallah, second Saudi Arabia profile. Bilingual secretary and document controller employers print real typing expectations in their advertisements, because directors and project teams reward secretaries who can listen, think, and type at the same time. No published national typing speed standard was verified for these roles, and each employer sets its own expectation, so the job advertisement for your exact role is the authority. Bilingual secretary and document controller roles commonly look for English typing between forty and fifty words per minute with accuracy of ninety five percent or better, alongside Arabic skill for the bilingual half of the job. Accuracy carries real weight: a wrong date, a wrong amount in riyals, a wrong revision number, or a letter sent to the wrong address can damage a contract or a reputation. Practice here uses a five minute English copy format against a forty five words per minute benchmark with ninety five percent accuracy, inside the commonly expected range, and training toward fifty builds a margin for dense documents. Arabic typing with right to left text and the Arabic keyboard layout is planned as a later phase and is never claimed as live today; English copy practice builds the keyboard half of the bilingual skill now. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official job advertisement for your exact role.',
    qualifyingEnglishWpm: 45,
    durationMinutes: 5,
    accuracyRequirement: 'No published national typing standard verified; bilingual secretary and document controller employers commonly expect 40-50 WPM English with 95 percent accuracy; practice benchmark here is 45 WPM English copy typing at 95 percent accuracy, Arabic planned later',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 45 WPM benchmark)',
    passageType: 'Business Correspondence and Document Control (original practice passages, Saudi workplace context)',
    freeOrPro: 'free',
    officialSource: 'https://jadarat.sa',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No published national typing standard verified; each employer sets its own expectation',
      'Bilingual secretary and document controller roles commonly expect 40 to 50 WPM English with 95 percent accuracy',
      'Names, dates, amounts in riyals, revision numbers and addresses must be exact',
      'English 5-minute copy practice at the 45 WPM benchmark is live here; Arabic typing is planned later'
    ],
    instructions: [
      'Practise the full five minutes; 45 WPM means about 225 clean words.',
      'Keep accuracy at ninety five percent or better; names, dates and figures must match.',
      'Aim for 50 clean WPM in practice so 45 stays safe with dense documents.',
      'Verify the requirement in the official job advertisement for your exact role.'
    ],
    faqs: [
      { question: 'What typing speed do Saudi bilingual secretary jobs expect?', answer: 'Bilingual secretary and document controller employers commonly look for English typing between forty and fifty words per minute with accuracy of ninety five percent or better, alongside Arabic skill. Practice here uses forty five words per minute English copy typing at ninety five percent accuracy as the benchmark.' },
      { question: 'Is there one Saudi secretary typing examination?', answer: 'No published national typing standard was verified for these roles; each employer sets its own expectation in the job advertisement. This page builds the real keyboard skill against the commonly expected range.' },
      { question: 'Is Arabic typing practice available here?', answer: 'Not yet. English copy practice is live now and builds speed and accuracy on business vocabulary; Arabic typing with right to left text and the Arabic keyboard layout is planned as a later phase, so no claim is made for it here.' },
      { question: 'Is TypingWallah affiliated with Jadarat or the Saudi Government?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official job advertisement.' }
    ],
    relatedExams: ['saudi-admin-data-entry', 'uae-admin-document-controller', 'singapore-banking-customer-ops']
  },
  'germany-ihk-tastschreiben': {
    id: 'germany-ihk-tastschreiben',
    name: 'Germany IHK Tastschreiben / Büromanagement',
    fullName: 'Germany IHK Tastschreiben and Büromanagement Typing Practice (10-Minuten-Abschrift)',
    shortTag: 'Germany IHK',
    slug: 'germany-ihk-tastschreiben',
    conductedBy: 'IHK chambers, Berufsschulen, Behörden and employers set their own requirements; no single national typing exam',
    category: 'international',
    state: 'Germany',
    posts: ['Kaufmann/Kauffrau für Büromanagement', 'Verwaltungsfachangestellte', 'Bürokaufmann/Bürokauffrau', 'Office Administrator'],
    typingRequired: true,
    skillTestType: '10-Minuten-Abschrift Tradition, Anschläge per Minute with Error Quotient (5-Minute German Practice Format)',
    overview:
      'Seventeenth international country on TypingWallah, and the first where the native language practice is live on day one, because German uses Latin script with umlauts. Honest pattern first: Germany has no single national typing exam. The classic measure is the ten minute copy test, the 10-Minuten-Abschrift, counted in Anschläge, keystrokes per minute, where every key press counts including space and shift, and graded by a strict error quotient of errors times one hundred divided by total keystrokes. IHK chambers, vocational schools, authorities, and employers each set their own values, so the Prüfungsordnung or job advertisement for your exact role is always the authority. IHK München, for example, requires at least one thousand two hundred keystrokes in ten minutes with at most zero point three six percent errors on a PC for its certificate of typing skill, and that is a floor, not a workplace target. Office and Büromanagement employers commonly expect about two hundred to two hundred and fifty keystrokes per minute, roughly forty to fifty words, together with DIN 5008 letter formatting. Practice here uses original German passages in a five minute format against a forty words per minute benchmark, about two hundred Anschläge per minute, at ninety five percent accuracy. A QWERTZ keyboard is recommended so umlauts and the swapped Y and Z keys sit where German training expects them. Always verify the requirement in your official Prüfungsordnung or Stellenanzeige.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No single national typing exam; IHK München certificate floor is 1,200 Anschläge in 10 minutes with at most 0.36 percent errors on PC, office employers commonly expect 200-250 Anschläge/min; practice benchmark here is 40 WPM (about 200 Anschläge/min) at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM / about 200 Anschläge per minute benchmark)',
    passageType: 'Büromanagement, DIN 5008 and 10-Minuten-Abschrift (original German practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ihk.de',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; IHK chambers, schools, Behörden and employers set their own values',
      'Classic measure is the 10-Minuten-Abschrift in Anschläge (keystrokes) per minute with a strict error quotient',
      'IHK München certificate floor: 1,200 Anschläge in 10 minutes, at most 0.36 percent errors on PC',
      'German 5-minute practice at the 40 WPM benchmark (about 200 Anschläge/min) is live here; QWERTZ keyboard recommended'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean words, roughly 1,000 Anschläge.',
      'Keep accuracy at ninety five percent or better; the German error quotient punishes every mistake.',
      'Use a QWERTZ keyboard if you can, so umlauts and Y/Z sit in the German positions.',
      'Verify the requirement in your official Prüfungsordnung or Stellenanzeige.'
    ],
    faqs: [
      { question: 'Is there a Germany government typing test?', answer: 'No single national typing exam exists. The classic measure is the 10-Minuten-Abschrift counted in Anschläge per minute with an error quotient, and IHK chambers, vocational schools, authorities, and employers each set their own values. The Prüfungsordnung or job advertisement for your exact role is the authority.' },
      { question: 'How many Anschläge per minute do German office jobs expect?', answer: 'Office and Büromanagement employers commonly expect about two hundred to two hundred and fifty keystrokes per minute, roughly forty to fifty words, with DIN 5008 formatting. Practice here uses forty words per minute at ninety five percent accuracy as the benchmark.' },
      { question: 'Is German typing practice available here?', answer: 'Yes. Original German passages with umlauts are live now, because German uses Latin script. A QWERTZ keyboard is recommended so the keys match German training.' },
      { question: 'Is TypingWallah affiliated with the IHK?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official Prüfungsordnung or job advertisement.' }
    ],
    relatedExams: ['germany-justiz-schreibkraft', 'saudi-admin-data-entry', 'ireland-public-service-clerical']
  },
  'germany-justiz-schreibkraft': {
    id: 'germany-justiz-schreibkraft',
    name: 'Germany Justiz / Schreibkraft',
    fullName: 'Germany Justiz, Kanzlei and Schreibkraft Typing Practice',
    shortTag: 'Germany Justiz',
    slug: 'germany-justiz-schreibkraft',
    conductedBy: 'Gerichte, Staatsanwaltschaften, Kanzleien and Notariate recruit separately; each Ausschreibung sets its own requirement',
    category: 'international',
    state: 'Germany',
    posts: ['Justizfachangestellte', 'Rechtsanwalts- und Notarfachangestellte', 'Schreibkraft', 'Protokollführerin/Protokollführer'],
    typingRequired: true,
    skillTestType: 'Employer-Set Schreibkraft Typing, German Copy Practice Live (5-Minute Practice Format)',
    overview:
      'Seventeenth international country on TypingWallah, second Germany profile. A Schreibkraft in the Justiz, a court, a law firm, or a notary office writes where every word can carry consequences: hearing protocols, court orders and summonses, pleadings, contracts, and deadline registers. Names, file references, paragraph numbers, and dates must be exact, because one wrong character can send a summons to the wrong person or miscalculate a deadline. Honest pattern first: no single national typing exam stands behind these roles. Courts, public prosecutors, law firms, and notaries recruit separately and each Ausschreibung or job advertisement sets its own requirement, so that advertisement is always the authority for your exact post. Where employers print expectations, Justiz, Kanzlei, and assistant roles commonly look for about two hundred and fifty to three hundred and fifty Anschläge per minute, roughly fifty to seventy words, at very high accuracy, alongside legal vocabulary and stamina for long dictation. Practice here uses original German passages in a five minute format against a fifty words per minute benchmark, about two hundred and fifty Anschläge per minute, at ninety five percent accuracy, inside the commonly expected range, with training toward fifty five building a margin for dense legal text. A QWERTZ keyboard is recommended. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official Ausschreibung for your exact role.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'No single national typing exam; Justiz, Kanzlei and Schreibkraft employers commonly expect 250-350 Anschläge/min at very high accuracy; practice benchmark here is 50 WPM (about 250 Anschläge/min) German copy typing at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM / about 250 Anschläge per minute benchmark)',
    passageType: 'Protokolle, Schriftsätze and Fristenkontrolle (original German practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.arbeitsagentur.de',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each Ausschreibung sets its own requirement',
      'Justiz, Kanzlei and Schreibkraft employers commonly expect 250 to 350 Anschläge/min at very high accuracy',
      'Names, Aktenzeichen, paragraph numbers, amounts in Euro and Fristen must be exact',
      'German 5-minute copy practice at the 50 WPM benchmark (about 250 Anschläge/min) is live here; QWERTZ recommended'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean words, roughly 1,250 Anschläge.',
      'Keep accuracy at ninety five percent or better; names, dates and file references must match.',
      'Aim for 55 clean WPM in practice so 50 stays safe with dense legal text.',
      'Verify the requirement in the official Ausschreibung for your exact role.'
    ],
    faqs: [
      { question: 'What typing speed do German Justiz and Kanzlei jobs expect?', answer: 'Justiz, Kanzlei, and Schreibkraft employers commonly look for about two hundred and fifty to three hundred and fifty Anschläge per minute, roughly fifty to seventy words, at very high accuracy. Practice here uses fifty words per minute German copy typing at ninety five percent accuracy as the benchmark.' },
      { question: 'Is there one Germany Schreibkraft typing examination?', answer: 'No single national typing exam was verified for these roles; courts, prosecutors, law firms, and notaries recruit separately and each Ausschreibung sets its own requirement. This page builds the real keyboard skill against the commonly expected range.' },
      { question: 'Is German typing practice available here?', answer: 'Yes. Original German passages with umlauts, legal vocabulary, and deadline and file-reference context are live now. A QWERTZ keyboard is recommended.' },
      { question: 'Is TypingWallah affiliated with the German Justiz?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official Ausschreibung.' }
    ],
    relatedExams: ['germany-ihk-tastschreiben', 'south-africa-ocj-court-typist', 'australia-court-transcription']
  }
  ,
  'france-adjoint-administratif': {
    id: 'france-adjoint-administratif',
    name: 'France Adjoint Administratif (Bureautique)',
    fullName: 'France Adjoint Administratif Concours Bureautique Practice (No Published Typing Speed)',
    shortTag: 'France Adjoint',
    slug: 'france-adjoint-administratif',
    conductedBy: 'Centres de gestion (territorial) and ministries (state) run separate concours; each avis de concours sets its own épreuves',
    category: 'international',
    state: 'France',
    posts: ['Adjoint administratif territorial', 'Adjoint administratif d’État', 'Agent d’accueil', 'Secrétaire de mairie'],
    typingRequired: true,
    skillTestType: 'Épreuve Pratique de Bureautique, 15 Minutes, No Published WPM (5-Minute French Practice Format)',
    overview:
      'Eighteenth international country on TypingWallah, and the honest pattern matters more than the benchmark. France publishes no typing speed for the adjoint administratif concours. The territorial practical office test, the épreuve pratique de bureautique, runs fifteen minutes at coefficient one and checks aptitude in word processing, spreadsheets and information technology; no words per minute figure appears in its published definition, and thresholds sold by private preparation courses are not in the official texts. The state concours is organised separately, so the avis de concours for your exact session is always the authority. That does not make the keyboard irrelevant, because a slow candidate loses precious time on simple instructions, and employers who do test typing commonly look for about forty to sixty words per minute for secretarial roles. Practice here uses original French passages in a five minute format against a forty words per minute benchmark at ninety five percent accuracy, so accents, capitals and French punctuation never become the obstacle. An AZERTY keyboard is recommended so the accented letters sit where French training expects them. Always verify the épreuves in your official avis de concours.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No published typing speed for the adjoint administratif concours; territorial épreuve pratique de bureautique is 15 minutes at coefficient 1 (word processing, spreadsheet, IT); practice benchmark here is 40 WPM French at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 40 WPM French benchmark; no official WPM exists)',
    passageType: 'Concours bureautique, courrier administratif and accents AZERTY (original French practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.concours-territorial.fr',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No published typing speed for the adjoint administratif concours; beware invented thresholds',
      'Territorial épreuve pratique de bureautique: 15 minutes, coefficient 1, word processing, spreadsheet and IT',
      'State and territorial concours are organised separately; your avis de concours is the authority',
      'French 5-minute practice at the 40 WPM benchmark is live here; AZERTY keyboard recommended'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean French words with accents.',
      'Keep accuracy at ninety five percent or better; names, dates and dossier references must match.',
      'Use an AZERTY keyboard if you can, so accented letters sit in the French positions.',
      'Verify the épreuves in your official avis de concours; no official WPM exists.'
    ],
    faqs: [
      { question: 'Is there a France adjoint administratif typing speed?', answer: 'No published typing speed exists for this concours. The territorial practical office test runs fifteen minutes at coefficient one and checks word processing, spreadsheets and information technology, with no words per minute figure in its published definition. Your avis de concours is the authority.' },
      { question: 'Why practise at 40 WPM then?', answer: 'Because a slow keyboard still costs time on simple instructions, and employers who test typing commonly look for about forty to sixty words per minute for secretarial roles. Forty words per minute French at ninety five percent accuracy is a training benchmark here, not an official threshold.' },
      { question: 'Is French typing practice available here?', answer: 'Yes. Original French passages with accents are live now, because French uses Latin script. An AZERTY keyboard is recommended so the keys match French training.' },
      { question: 'Is TypingWallah affiliated with the French administration?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the épreuves in your official avis de concours.' }
    ],
    relatedExams: ['france-greffier-secretariat', 'germany-ihk-tastschreiben', 'ireland-public-service-clerical']
  },
  'france-greffier-secretariat': {
    id: 'france-greffier-secretariat',
    name: 'France Greffier / Secrétariat Judiciaire & Médical',
    fullName: 'France Greffier, Secrétariat Judiciaire and Secrétariat Médical Typing Practice',
    shortTag: 'France Greffier',
    slug: 'france-greffier-secretariat',
    conductedBy: 'Ministère de la Justice, juridictions, hôpitaux and cabinets recruit separately; each avis or annonce sets its own requirement',
    category: 'international',
    state: 'France',
    posts: ['Greffier des services judiciaires', 'Secrétaire judiciaire', 'Secrétaire médical', 'Assistant juridique'],
    typingRequired: true,
    skillTestType: 'Employer-Set Secretarial Typing, French Copy Practice Live (5-Minute Practice Format)',
    overview:
      'Eighteenth international country on TypingWallah, second France profile. A greffier or a judicial or medical secretary writes where every word can carry consequences: hearing records and procès-verbaux, summonses and decisions, medical reports and patient letters, deadline registers and case files. Names, dates, dossier references and amounts must be exact, because one wrong character can send a summons to the wrong person, misstate a treatment or lose a procedural deadline. Honest pattern first: no single national typing exam stands behind these roles. The Ministry of Justice, courts, hospitals and private cabinets recruit separately and each avis de concours or job advertisement sets its own requirement, so that document is always the authority for your exact post. Where employers print expectations, secretarial roles commonly look for about forty five to sixty words per minute, and court and medical secretarial work sits at the accuracy first end of that range, alongside legal or medical vocabulary and stamina for long dictation. Practice here uses original French passages in a five minute format against a fifty words per minute benchmark at ninety five percent accuracy, inside the commonly expected range, with training toward fifty five building a margin for dense legal and medical text. An AZERTY keyboard is recommended. An online practice score is preparation only, not an employer certificate. Always verify the requirement in the official avis or annonce for your exact role.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'No single national typing exam; secretarial employers commonly expect 45-60 WPM, court and medical secretarial at the accuracy-first end; practice benchmark here is 50 WPM French copy typing at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 50 WPM French benchmark)',
    passageType: 'Procès-verbaux, comptes rendus and délais de procédure (original French practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.justice.gouv.fr',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam; each avis de concours or annonce sets its own requirement',
      'Secretarial employers commonly expect 45 to 60 WPM; court and medical work is accuracy first',
      'Names, dates, dossier references, amounts in euros and procedural deadlines must be exact',
      'French 5-minute copy practice at the 50 WPM benchmark is live here; AZERTY recommended'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean French words with accents.',
      'Keep accuracy at ninety five percent or better; names, dates and references must match.',
      'Aim for 55 clean WPM in practice so 50 stays safe with dense legal or medical text.',
      'Verify the requirement in the official avis de concours or annonce for your exact role.'
    ],
    faqs: [
      { question: 'What typing speed do French greffier and secretarial jobs expect?', answer: 'Secretarial employers commonly look for about forty five to sixty words per minute, with court and medical secretarial work at the accuracy first end. Practice here uses fifty words per minute French copy typing at ninety five percent accuracy as the benchmark.' },
      { question: 'Is there one France greffier typing examination?', answer: 'No single national typing exam was verified for these roles; the Ministry of Justice, courts, hospitals and cabinets recruit separately and each avis or annonce sets its own requirement. This page builds the real keyboard skill against the commonly expected range.' },
      { question: 'Is French typing practice available here?', answer: 'Yes. Original French passages with accents, legal and medical vocabulary, and deadline and dossier context are live now. An AZERTY keyboard is recommended.' },
      { question: 'Is TypingWallah affiliated with the French Ministry of Justice?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in the official avis de concours or annonce.' }
    ],
    relatedExams: ['france-adjoint-administratif', 'germany-justiz-schreibkraft', 'south-africa-ocj-court-typist']
  },
  'japan-nihongo-wapro-kentei': {
    id: 'japan-nihongo-wapro-kentei',
    name: 'Japan Nihongo Wapro Kentei (日本語ワープロ検定)',
    fullName: 'Japan Japanese Word-Processing Test Grade 2 Practice (500 Characters in 10 Minutes)',
    shortTag: 'Japan Wapro',
    slug: 'japan-nihongo-wapro-kentei',
    conductedBy: 'Japan Testing Association (日本情報処理検定協会), supported by the Ministry of Education, Culture, Sports, Science and Technology',
    category: 'international',
    state: 'Japan',
    posts: ['Office administration (事務)', 'Data entry operator', 'Secretary', 'School and municipal office staff'],
    typingRequired: true,
    skillTestType: 'Official Speed Test 10 Minutes, Grade 2 = 500 Japanese Characters (Spaced-Phrase Practice Format)',
    overview:
      'Nineteenth international country on TypingWallah, and Japan counts typing in characters, not words. The Nihongo Wapro Kentei, the Japanese Word-Processing Test run by the Japan Testing Association with Ministry of Education support, has a ten minute speed test typed from a handwritten manuscript: Grade 4 needs 200 characters, Grade 3 needs 300, Pre-2 needs 400, Grade 2 needs 500, Pre-1 needs 600, Grade 1 needs 700 and Shodan needs 800. Mistakes deduct one, three or five characters each depending on grade, three characters at Grade 2, and a twenty minute document-making test with tables must also be passed at eighty points. Practice here targets the Grade 2 standard of five hundred Japanese characters in ten minutes, about fifty characters a minute, with original Japanese passages. Japanese has no spaces, so practice passages are spaced phrase by phrase so the simulator can score them; type the spaces as shown, confirm each IME conversion with Enter first, and remember the real exam text is unspaced. Always verify the current syllabus with the Japan Testing Association.',
    qualifyingEnglishWpm: 10,
    durationMinutes: 10,
    accuracyRequirement: 'Official Grade 2 standard: 500 Japanese characters in 10 minutes, 3 characters deducted per mistake, plus 20-minute document-making test at 80 points; practice benchmark here is the Grade 2 character standard (shown as 10 WPM equivalent, 50 characters a minute)',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Official: characters typed in 10 minutes minus 3 characters per mistake at Grade 2, pass at 500 or more; practice evaluation here against the same character standard with spaced-phrase passages',
    passageType: 'Business documents and office Japanese (original Japanese spaced-phrase practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.goukaku.ne.jp',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Official speed test: 10 minutes from a handwritten manuscript, counted in Japanese characters',
      'Grade 4 = 200, Grade 3 = 300, Pre-2 = 400, Grade 2 = 500, Pre-1 = 600, Grade 1 = 700, Shodan = 800 characters',
      'Mistakes deduct 1, 3 or 5 characters each by grade (3 at Grade 2); document-making test 20 minutes, 80 points to pass',
      'Japanese spaced-phrase practice at the Grade 2 standard is live here; real exam text is unspaced, confirm IME conversion with Enter'
    ],
    instructions: [
      'Practise the full ten minutes; Grade 2 means 500 clean Japanese characters, about 50 a minute.',
      'Type the spaces between phrases as shown and confirm each IME conversion with Enter before the space.',
      'Keep mistakes low; at Grade 2 every mistake deducts three characters from your total.',
      'Verify the current syllabus, dates and fees with the Japan Testing Association before applying.'
    ],
    faqs: [
      { question: 'What is the Japan Nihongo Wapro Kentei typing standard?', answer: 'The speed test runs ten minutes from a handwritten manuscript and is counted in Japanese characters: Grade 4 needs 200, Grade 3 needs 300, Pre-2 needs 400, Grade 2 needs 500, Pre-1 needs 600, Grade 1 needs 700 and Shodan needs 800, with one, three or five characters deducted per mistake depending on grade. A twenty minute document-making test must also be passed.' },
      { question: 'Why are the Japanese practice passages spaced?', answer: 'Japanese text normally has no spaces, but the simulator scores phrase by phrase, so practice passages are spaced between phrases. Type the spaces as shown, confirm each IME conversion with Enter first, and remember the real exam manuscript is unspaced.' },
      { question: 'Why does the benchmark show 10 WPM?', answer: 'Japan counts characters, not words. Five hundred characters in ten minutes is fifty characters a minute, which equals ten words a minute in the standard five-characters-per-word measure this site uses. The character standard is the one that matters.' },
      { question: 'Is TypingWallah affiliated with the Japan Testing Association?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the syllabus, dates and fees with the Japan Testing Association.' }
    ],
    relatedExams: ['japan-bunsho-nyuryoku-speed', 'france-adjoint-administratif', 'germany-ihk-tastschreiben']
  },
  'japan-bunsho-nyuryoku-speed': {
    id: 'japan-bunsho-nyuryoku-speed',
    name: 'Japan Bunsho Nyuryoku Speed (文章入力スピード認定)',
    fullName: 'Japan Text Input Speed Certification Grade 2 Practice (600 Net Characters in 10 Minutes)',
    shortTag: 'Japan Input Speed',
    slug: 'japan-bunsho-nyuryoku-speed',
    conductedBy: 'Japan Testing Association (日本情報処理検定協会), supported by the Ministry of Education, Culture, Sports, Science and Technology',
    category: 'international',
    state: 'Japan',
    posts: ['Data entry operator', 'Office administration (事務)', 'Remote input work', 'Bank and municipal office staff'],
    typingRequired: true,
    skillTestType: 'Official Pure Input Test 10 Minutes, Grade 2 = 600 Net Japanese Characters (Spaced-Phrase Practice Format)',
    overview:
      'Nineteenth international country on TypingWallah, second Japan profile. The Bunsho Nyuryoku Speed Nintei, the Text Input Speed Certification run by the Japan Testing Association with Ministry of Education support, is a pure ten minute input test: type the given text exactly as shown, and your grade is certified by net characters, total characters minus one character per error. Grade 6 needs 50 net characters, Grade 5 needs 100, Grade 4 needs 250, Grade 3 needs 350, Pre-2 needs 450, Grade 2 needs 600, Pre-1 needs 800, Grade 1 needs 1000, Shodan needs 1500 and Tokudan needs 2000. Practice here targets the Grade 2 standard of six hundred net Japanese characters in ten minutes, about sixty characters a minute, with original Japanese passages including numbers and proper nouns. Japanese has no spaces, so practice passages are spaced phrase by phrase so the simulator can score them; type the spaces as shown, confirm each IME conversion with Enter first, and remember the real exam text is unspaced. Always verify the current syllabus with the Japan Testing Association.',
    qualifyingEnglishWpm: 12,
    durationMinutes: 10,
    accuracyRequirement: 'Official Grade 2 standard: 600 net Japanese characters in 10 minutes, 1 character deducted per error; practice benchmark here is the Grade 2 character standard (shown as 12 WPM equivalent, 60 characters a minute)',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Official: net characters = total characters minus 1 per error in 10 minutes, Grade 2 pass at 600 or more; practice evaluation here against the same character standard with spaced-phrase passages',
    passageType: 'Data entry, numbers and proper nouns (original Japanese spaced-phrase practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.goukaku.ne.jp',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Official pure input test: 10 minutes, type the given text exactly, certified by net characters',
      'Grade 4 = 250, Grade 3 = 350, Pre-2 = 450, Grade 2 = 600, Pre-1 = 800, Grade 1 = 1000 net characters',
      'One character deducted per error; no document-making section, speed and accuracy only',
      'Japanese spaced-phrase practice at the Grade 2 standard is live here; real exam text is unspaced, confirm IME conversion with Enter'
    ],
    instructions: [
      'Practise the full ten minutes; Grade 2 means 600 net Japanese characters, about 60 a minute.',
      'Type the spaces between phrases as shown and confirm each IME conversion with Enter before the space.',
      'Keep errors low; every error deducts one character from your net total.',
      'Verify the current syllabus, dates and fees with the Japan Testing Association before applying.'
    ],
    faqs: [
      { question: 'What is the Japan Bunsho Nyuryoku Speed standard?', answer: 'It is a ten minute pure input test certified by net characters, total characters minus one per error: Grade 4 needs 250, Grade 3 needs 350, Pre-2 needs 450, Grade 2 needs 600, Pre-1 needs 800 and Grade 1 needs 1000 net characters, with Shodan at 1500 and Tokudan at 2000.' },
      { question: 'How is this different from the Nihongo Wapro Kentei?', answer: 'The Wapro Kentei also tests document making with tables over twenty minutes and deducts up to five characters per mistake at higher grades. The Bunsho Nyuryoku Speed test measures pure input speed and accuracy only, with one character deducted per error.' },
      { question: 'Why does the benchmark show 12 WPM?', answer: 'Japan counts characters, not words. Six hundred net characters in ten minutes is sixty characters a minute, which equals twelve words a minute in the standard five-characters-per-word measure this site uses. The character standard is the one that matters.' },
      { question: 'Is TypingWallah affiliated with the Japan Testing Association?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the syllabus, dates and fees with the Japan Testing Association.' }
    ],
    relatedExams: ['japan-nihongo-wapro-kentei', 'france-greffier-secretariat', 'germany-justiz-schreibkraft']
  },
  'korea-word-processor': {
    id: 'korea-word-processor',
    name: 'Korea Word Processor (워드프로세서)',
    fullName: 'Korea Word Processor National Qualification Practice (350 Keystrokes a Minute Benchmark)',
    shortTag: 'Korea Word Processor',
    slug: 'korea-word-processor',
    conductedBy: 'Korea Chamber of Commerce and Industry (대한상공회의소, KCCI)',
    category: 'international',
    state: 'Korea',
    posts: ['Office administration (사무직)', 'Public institution clerk', 'Data entry operator', 'Secretary'],
    typingRequired: true,
    skillTestType: 'Written 60 Questions in 60 Minutes + Practical Document Editing 30 Minutes, 80 Points to Pass (No Published Keystroke Cutoff)',
    overview:
      'Twentieth international country on TypingWallah, and Korea counts typing in keystrokes per minute (타수), not words: one Hangul syllable takes two to four keystrokes on the standard Dubeolsik (두벌식) layout, about 2.48 on average. The Word Processor (워드프로세서) is a single-grade national technical qualification run by the Korea Chamber of Commerce and Industry. The written test has 60 questions in 60 minutes across word-processing terms and functions, PC operating systems, and computers and information use, passing at 40 or more in each subject with an average of 60 or more. The practical test edits one given document in 30 minutes in Hangul or MS Word and passes at 80 points or more. There is no published keystroke (타수) cutoff: finishing the document inside the time is the real test, so practice here targets a safe pace of 350 keystrokes a minute, about 140 Hangul syllables a minute, with original Korean passages. That benchmark is a practice expectation, not an official rule. Type with a Korean IME on the Dubeolsik layout and always verify the current syllabus, dates and fees with the Korea Chamber of Commerce and Industry.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'No published official keystroke cutoff; practical pass is 80 points for one document edited in 30 minutes. Practice benchmark here is 350 keystrokes a minute (타수) at 95 percent accuracy, shown as 35 WPM equivalent',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Official: written 40 per subject and 60 average, practical document editing 80 points in 30 minutes, no published keystroke cutoff; practice evaluation here estimates keystrokes as Hangul syllables typed times 2.48 against the 350타/min benchmark',
    passageType: 'Official documents and office Korean (original Korean practice passages, Dubeolsik layout)',
    freeOrPro: 'free',
    officialSource: 'https://license.korcham.net',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Written test: 60 questions in 60 minutes, 40 or more in each subject and average 60 or more to pass',
      'Practical test: edit one document in 30 minutes in Hangul or MS Word, 80 points or more to pass',
      'No published keystroke (타수) cutoff; finishing the document in time is the real test',
      'Korean practice at a safe-pace 350 keystrokes a minute benchmark is live here; Dubeolsik (두벌식) layout with a Korean IME'
    ],
    instructions: [
      'Practise the full five minutes; 350 keystrokes a minute is about 140 Hangul syllables a minute.',
      'Use a Korean IME on the standard Dubeolsik (두벌식) layout and type the spaces between phrases as shown.',
      'Keep mistakes low; editing speed and document functions matter together in the real practical test.',
      'Verify the current syllabus, dates and fees with the Korea Chamber of Commerce and Industry before applying.'
    ],
    faqs: [
      { question: 'What is the Korea Word Processor typing standard?', answer: 'There is no published keystroke (타수) cutoff. The written test is 60 questions in 60 minutes, passing at 40 or more in each subject with an average of 60 or more, and the practical test edits one document in 30 minutes in Hangul or MS Word, passing at 80 points or more. Finishing the document inside the time is the real test.' },
      { question: 'Why is Korean typing counted in keystrokes (타수)?', answer: 'One Hangul syllable takes two to four keystrokes on the standard Dubeolsik layout, about 2.48 on average, so Korea measures keystrokes per minute rather than finished syllables or words. This simulator estimates your keystrokes as syllables typed times 2.48.' },
      { question: 'Why does the benchmark show 35 WPM?', answer: '350 keystrokes a minute is about 140 Hangul syllables a minute, shown here as a 35 WPM equivalent for comparison with other exams. The keystroke pace is the figure that matters, and it is a practice benchmark, not an official cutoff.' },
      { question: 'Is TypingWallah affiliated with the Korea Chamber of Commerce and Industry?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the syllabus, dates and fees with the Korea Chamber of Commerce and Industry.' }
    ],
    relatedExams: ['korea-itq-hangul', 'japan-nihongo-wapro-kentei', 'germany-ihk-tastschreiben']
  },
  'korea-itq-hangul': {
    id: 'korea-itq-hangul',
    name: 'Korea ITQ Hangul (ITQ 한글)',
    fullName: 'Korea ITQ Hangul Office Certification Practice (400 Keystrokes a Minute Benchmark)',
    shortTag: 'Korea ITQ',
    slug: 'korea-itq-hangul',
    conductedBy: 'Korea Productivity Center (한국생산성본부, KPC)',
    category: 'international',
    state: 'Korea',
    posts: ['Office administration (사무직)', 'Public enterprise clerk', 'Data entry operator', 'OA Master candidate'],
    typingRequired: true,
    skillTestType: 'Practical-Only Certification, Each Subject Scored out of 500, Grade A from 400 (No Published Keystroke Cutoff)',
    overview:
      'Twentieth international country on TypingWallah, second Korea profile. ITQ (Information Technology Qualification) run by the Korea Productivity Center is a practical-only, nationally recognised private certification of office software skills, with subjects including Hangul, Excel and PowerPoint. Each subject is scored out of 500: Grade C from 200 points, Grade B from 300 and Grade A from 400, and Grade A in three subjects earns the OA Master certification. The Hangul subject tests document writing with styles, tables and charts, formulas and drawing tools inside a time limit. There is no published keystroke (타수) cutoff, so practice here targets 400 keystrokes a minute, about 160 Hangul syllables a minute, with original Korean passages including numbers and proper nouns. That benchmark is a site standard for comfortable office pace, not an official rule. Korea counts typing in keystrokes per minute because one Hangul syllable takes about 2.48 keystrokes on the standard Dubeolsik (두벌식) layout. Type with a Korean IME and always verify the current syllabus, dates and fees with the Korea Productivity Center.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No published official keystroke cutoff; ITQ grades are points out of 500 (Grade C 200, Grade B 300, Grade A 400). Practice benchmark here is 400 keystrokes a minute (타수) at 95 percent accuracy, shown as 40 WPM equivalent',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Official: practical-only subjects scored out of 500, Grade A from 400, no published keystroke cutoff; practice evaluation here estimates keystrokes as Hangul syllables typed times 2.48 against the 400타/min benchmark',
    passageType: 'Office documents, numbers and proper nouns (original Korean practice passages, Dubeolsik layout)',
    freeOrPro: 'free',
    officialSource: 'https://license.kpc.or.kr',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Practical-only certification; subjects include Hangul, Excel and PowerPoint, each scored out of 500',
      'Grade C from 200 points, Grade B from 300, Grade A from 400; Grade A in three subjects earns OA Master',
      'No published keystroke (타수) cutoff; document functions and finishing in time decide the grade',
      'Korean practice at a 400 keystrokes a minute benchmark is live here; Dubeolsik (두벌식) layout with a Korean IME'
    ],
    instructions: [
      'Practise the full five minutes; 400 keystrokes a minute is about 160 Hangul syllables a minute.',
      'Use a Korean IME on the standard Dubeolsik (두벌식) layout and type the spaces between phrases as shown.',
      'Keep mistakes low; numbers and proper nouns count strictly in office documents.',
      'Verify the current syllabus, dates and fees with the Korea Productivity Center before applying.'
    ],
    faqs: [
      { question: 'What is the Korea ITQ Hangul standard?', answer: 'ITQ is practical-only and each subject is scored out of 500: Grade C from 200 points, Grade B from 300 and Grade A from 400, with OA Master for Grade A in three subjects. There is no published keystroke (타수) cutoff; document functions and finishing inside the time decide the grade.' },
      { question: 'How is ITQ different from the Word Processor qualification?', answer: 'The Word Processor (워드프로세서) is a national technical qualification from the Korea Chamber of Commerce and Industry with a written test plus a 30-minute practical. ITQ from the Korea Productivity Center is practical-only across several office subjects and is graded A, B or C by points.' },
      { question: 'Why does the benchmark show 40 WPM?', answer: '400 keystrokes a minute is about 160 Hangul syllables a minute, shown here as a 40 WPM equivalent for comparison with other exams. The keystroke pace is the figure that matters, and it is a practice benchmark, not an official cutoff.' },
      { question: 'Is TypingWallah affiliated with the Korea Productivity Center?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify the syllabus, dates and fees with the Korea Productivity Center.' }
    ],
    relatedExams: ['korea-word-processor', 'japan-bunsho-nyuryoku-speed', 'france-greffier-secretariat']
  },
  'indonesia-cpns-admin': {
    id: 'indonesia-cpns-admin',
    name: 'Indonesia CPNS Agency Admin',
    fullName: 'Indonesia CPNS Agency Administration Typing Practice (SKB Practical Where Set)',
    shortTag: 'Indonesia CPNS',
    slug: 'indonesia-cpns-admin',
    conductedBy: 'Badan Kepegawaian Negara (BKN) CPNS framework; each instansi sets its own SKB practical stage',
    category: 'international',
    state: 'Indonesia',
    posts: ['Pengelola Administrasi', 'Pengadministrasi Perkantoran', 'Arsiparis', 'Pranata Komputer'],
    typingRequired: true,
    skillTestType: 'No Single National Typing Exam; Agency SKB Practical Computer Test Where Set (5-Minute Practice Format)',
    overview:
      'Twenty-first international country on TypingWallah. Honest pattern first: Indonesia has no single national typing examination for CPNS selection. Recruitment runs through the BKN framework of administrative screening, the SKD computer assisted test, and then an agency-specific SKB stage, and typing appears only where a ministry, regional government, court or hospital puts a practical computer or typing test into its own technical guidance. Language, duration, and whether the task is copying an official letter, building a table, or formatting a document all follow that instansi guidance, so competitor speed claims should not be treated as an official cutoff. Practice here uses a five minute Bahasa Indonesia format against a thirty five words per minute benchmark with ninety five percent accuracy, with original passages about official letters, agendas and selection stages. Bahasa Indonesia uses the Latin alphabet on a standard QWERTY keyboard, so native practice is live now. Always verify the requirement in your official announcement and petunjuk teknis.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'No single national typing exam; agency SKB practical where set. Practice benchmark here is 35 WPM Bahasa Indonesia at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 35 WPM benchmark; no official national cutoff)',
    passageType: 'Surat Dinas, Agenda and Selection Records in Bahasa Indonesia (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.bkn.go.id',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national CPNS typing exam; selection is screening, SKD, then agency-specific SKB',
      'Typing appears only where an instansi sets a practical computer test in its petunjuk teknis',
      'Task, language and duration follow the instansi announcement, not a national speed figure',
      'Bahasa Indonesia 5-minute practice at the 35 WPM / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 35 WPM means about 175 clean words.',
      'Keep accuracy at ninety five percent or better; names, dates and rupiah figures count strictly.',
      'Aim for 40 clean WPM in practice so 35 stays safe under selection pressure.',
      'Verify the requirement in your official announcement and petunjuk teknis.'
    ],
    faqs: [
      { question: 'What typing speed does CPNS require?', answer: 'There is no single national typing speed for CPNS. Selection runs through administrative screening, the SKD computer assisted test, and an agency-specific SKB stage. Typing is tested only where an instansi sets a practical computer test in its own technical guidance.' },
      { question: 'Is Bahasa Indonesia typing available here?', answer: 'Yes. Bahasa Indonesia uses the Latin alphabet on a standard QWERTY keyboard, so original Bahasa Indonesia passages about official letters, agendas and selection stages are live here, free and without login.' },
      { question: 'Is TypingWallah affiliated with BKN?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official announcement and petunjuk teknis.' }
    ],
    relatedExams: ['indonesia-court-transcriber', 'malaysia-spa-pembantu-tadbir', 'philippines-govt-clerk']
  },
  'indonesia-court-transcriber': {
    id: 'indonesia-court-transcriber',
    name: 'Indonesia Court Transcriber',
    fullName: 'Indonesia Court Transcriber Typing Practice (350 Characters a Minute Evidence)',
    shortTag: 'Indonesia Court',
    slug: 'indonesia-court-transcriber',
    conductedBy: 'Mahkamah Konstitusi (Constitutional Court) and each court for its own transcriber recruitment',
    category: 'international',
    state: 'Indonesia',
    posts: ['Transkriptor Sidang', 'Panitera Pengganti support', 'Risalah Persidangan staff'],
    typingRequired: true,
    skillTestType: 'Advert-Printed Evidence: At Least 350 Characters per Minute for Ad Hoc Transcribers (5-Minute Copy Practice Format)',
    overview:
      'Twenty-first international country on TypingWallah, second Indonesia profile. Court transcription is the fastest typing work in Indonesian public service: the transcriber turns hearings into written minutes that judges, parties and the public rely on. The advert-printed evidence is from the Constitutional Court itself: mkri.id reported in April 2024 that ad hoc transcribers needed typing speed of at least three hundred fifty characters per minute to transcribe hearings, which is about seventy words per minute equivalent. That figure belonged to an ad hoc role at that time; it is not a national court standard, and other courts set their own requirements in their own announcements. Practice here uses a five minute Bahasa Indonesia copy format against a seventy words per minute benchmark with ninety five percent accuracy, with long original passages about hearing minutes and legal terms. Real transcription also tests hearing, separating speakers, and honestly marking unclear audio; audio transcription practice is planned later, so this page is copy practice and stamina building, not a claim of full transcription simulation. Always verify the requirement in your exact court announcement.',
    qualifyingEnglishWpm: 70,
    durationMinutes: 5,
    accuracyRequirement: 'Advert-printed ad hoc evidence of at least 350 characters per minute (about 70 WPM), not a national standard. Practice benchmark here is 70 WPM Bahasa Indonesia at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, with accuracy at or above 95 percent (practice evaluation against the 70 WPM benchmark from the 350 characters per minute evidence)',
    passageType: 'Hearing Minutes and Legal Terms in Bahasa Indonesia (original long practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.mkri.id',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Advert-printed evidence: mkri.id April 2024 ad hoc transcribers at least 350 characters per minute',
      '350 characters per minute is about 70 WPM equivalent; it is not a national court standard',
      'Real transcription also tests hearing, speaker separation and marking unclear audio honestly',
      'Bahasa Indonesia 5-minute copy practice at the 70 WPM / 95 percent benchmark is live here; audio planned later'
    ],
    instructions: [
      'Practise the full five minutes; 70 WPM means about 350 clean words without a long pause.',
      'Keep accuracy at ninety five percent or better; names, case numbers and articles count strictly.',
      'Aim above 70 clean WPM in practice so the pace stays safe under selection pressure.',
      'Verify the requirement in your exact court announcement before applying.'
    ],
    faqs: [
      { question: 'What typing speed do Indonesian court transcribers need?', answer: 'The advert-printed evidence is from the Constitutional Court: mkri.id reported in April 2024 that ad hoc transcribers needed at least 350 characters per minute, about 70 WPM equivalent. That was an ad hoc role figure, not a national court standard, and each court sets its own requirement.' },
      { question: 'Does this page simulate audio transcription?', answer: 'Not yet. This is Bahasa Indonesia copy practice for speed and stamina with long hearing-minutes passages. Real transcription also tests hearing and speaker separation; audio transcription practice is planned later.' },
      { question: 'Is TypingWallah affiliated with Mahkamah Konstitusi?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official court announcement.' }
    ],
    relatedExams: ['indonesia-cpns-admin', 'australia-court-transcription', 'south-africa-ocj-court-typist']
  },
  'italy-concorso-amministrativo': {
    id: 'italy-concorso-amministrativo',
    name: 'Italy Concorso Amministrativo',
    fullName: 'Italy Concorso Amministrativo Typing Practice (Bando-Set Practical, Battute per Minute)',
    shortTag: 'Italy Concorso',
    slug: 'italy-concorso-amministrativo',
    conductedBy: 'Each Italian public administration through its own bando, published on inPA (Portale del Reclutamento)',
    category: 'international',
    state: 'Italy',
    posts: ['Istruttore Amministrativo', 'Assistente Amministrativo', 'Operatore Amministrativo', 'Addetto alla Segreteria'],
    typingRequired: true,
    skillTestType: 'No Single National Typing Threshold; Bando-Set Practical IT / Videoscrittura Where Set (5-Minute Practice Format)',
    overview:
      'Twenty-second international country on TypingWallah. Honest pattern first: Italy has no single national typing threshold for public concorsi. Every bando writes its own rules, including duration, how battute (keystrokes) are counted, whether spaces count, error penalties, backspace and keyboard layout, and most modern concorsi test practical IT and word processing rather than pure dattilografia. Italy counts battute, not words: one parola is about five battute, and administrative job adverts commonly ask for two hundred to two hundred fifty battute a minute, but the only figure that counts is the one in your exact bando. Practice here uses a five minute Italian format against a forty words per minute benchmark, about two hundred battute a minute, with ninety five percent accuracy and original passages about bandi, protocollo and office records. Italian uses the Latin alphabet with accents and apostrophes on an Italian QWERTY keyboard, so native practice is live now. Note for school ATA graduatorie: an attestato di dattilografia from a public body can earn a point for assistente amministrativo, and an online practice score is not that certificate. Always verify the requirement in your official bando on inPA.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No single national typing threshold; each bando sets its own rules. Practice benchmark here is 200 battute a minute (40 WPM) Italian at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, shown with the battute equivalent (1 parola is about 5 battute), with accuracy at or above 95 percent (practice evaluation against the 200 battute a minute benchmark; no official national cutoff)',
    passageType: 'Bando, Protocollo and Office Records in Italian (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.inpa.gov.it',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing threshold; every bando sets duration, battute counting, penalties and layout',
      'Italy counts battute (keystrokes), not words: 1 parola is about 5 battute',
      'Most modern concorsi test practical IT and videoscrittura rather than pure dattilografia',
      'Italian 5-minute practice at the 200 battute a minute (40 WPM) / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 200 battute a minute means about 1,000 clean battute, roughly 200 words.',
      'Keep accuracy at ninety five percent or better; accents, apostrophes, protocol numbers and dates count strictly.',
      'Aim for 250 clean battute a minute in practice so 200 stays safe under concorso pressure.',
      'Verify duration, counting and penalties in your exact bando on inPA.'
    ],
    faqs: [
      { question: 'What typing speed does an Italian concorso require?', answer: 'There is no single national typing threshold. Every bando sets its own rules for duration, battute counting, spaces, error penalties and keyboard layout, and many concorsi now test practical IT and word processing instead of pure dattilografia. Administrative adverts commonly mention 200 to 250 battute a minute, but your bando is the only authority.' },
      { question: 'What are battute and how do they convert to WPM?', answer: 'Battute are keystrokes. Italy measures typing speed in battute per minute rather than words, and one parola is about five battute, so 200 battute a minute is about 40 WPM and 275 battute a minute is about 55 WPM.' },
      { question: 'Does this practice give an ATA dattilografia certificate?', answer: 'No. For ATA graduatorie an attestato di dattilografia must come from a public body course to earn its point. TypingWallah is an independent free practice simulator, not affiliated with inPA or any Italian administration.' }
    ],
    relatedExams: ['italy-assemblea-segreteria', 'france-adjoint-administratif', 'germany-ihk-tastschreiben']
  },
  'italy-assemblea-segreteria': {
    id: 'italy-assemblea-segreteria',
    name: 'Italy Assemblea Segreteria',
    fullName: 'Italy Assemblea Coadiutore / Segreteria Typing Practice (Battute Bando Evidence)',
    shortTag: 'Italy Segreteria',
    slug: 'italy-assemblea-segreteria',
    conductedBy: 'Assemblee legislative and each administration or employer through its own bando or announcement',
    category: 'international',
    state: 'Italy',
    posts: ['Coadiutore Parlamentare', 'Segreteria di Direzione', 'Segreteria Legale', 'Segreteria Medica'],
    typingRequired: true,
    skillTestType: 'Bando Evidence: Assemblea Regionale Siciliana 2023, About 1,340 Battute in 5 Minutes (5-Minute Practice Format)',
    overview:
      'Twenty-second international country on TypingWallah, second Italy profile. Assembly and senior secretarial work is the fastest typing in Italian public and professional life: ordini del giorno, verbali, legal letters and medical documents must be ready quickly and without errors. The concrete bando evidence is the Assemblea Regionale Siciliana 2023 selection, whose practical test asked candidates to copy a text of about one thousand three hundred forty battute in five minutes on an Italian keyboard, with two attempts and the best one valid, a finish pace of about two hundred seventy battute a minute. That figure belonged to that bando and that profile; it is not a national standard, and other public selections have set far lower thresholds with different counting rules. Senior secretarial adverts commonly ask for two hundred fifty to three hundred fifty battute a minute. Practice here uses a five minute Italian format against a fifty five words per minute benchmark, about two hundred seventy five battute a minute, with ninety five percent accuracy and long original passages about assembly work, confidentiality and stamina. Always verify duration, counting and penalties in your exact bando or announcement.',
    qualifyingEnglishWpm: 55,
    durationMinutes: 5,
    accuracyRequirement: 'Bando evidence of about 1,340 battute in 5 minutes (about 270 battute a minute finish pace), not a national standard. Practice benchmark here is 275 battute a minute (55 WPM) Italian at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, shown with the battute equivalent (1 parola is about 5 battute), with accuracy at or above 95 percent (practice evaluation against the 275 battute a minute benchmark from the bando evidence)',
    passageType: 'Assembly Records, Verbali and Senior Secretarial Work in Italian (original long practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.inpa.gov.it',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Bando evidence: Assemblea Regionale Siciliana 2023, about 1,340 battute copied in 5 minutes, two attempts, best valid',
      'That is about 270 battute a minute finish pace; it is not a national standard and other bandi set far lower thresholds',
      'Senior secretarial adverts commonly ask for 250 to 350 battute a minute',
      'Italian 5-minute practice at the 275 battute a minute (55 WPM) / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 275 battute a minute means about 1,375 clean battute, roughly 275 words.',
      'Keep accuracy at ninety five percent or better; names, article numbers, dates and accents count strictly.',
      'Aim above 275 clean battute a minute in practice so the pace stays safe under selection pressure.',
      'Verify duration, counting and penalties in your exact bando before applying.'
    ],
    faqs: [
      { question: 'What typing speed do Italian assembly and secretarial roles need?', answer: 'The concrete bando evidence is the Assemblea Regionale Siciliana 2023 selection: copy about 1,340 battute in 5 minutes on an Italian keyboard, two attempts with the best valid, about 270 battute a minute finish pace. That was that bando, not a national standard. Senior secretarial adverts commonly ask for 250 to 350 battute a minute.' },
      { question: 'Is Italian typing available here?', answer: 'Yes. Italian uses the Latin alphabet with accents and apostrophes on an Italian QWERTY keyboard, so original long Italian passages about assembly records, verbali and secretarial work are live here, free and without login.' },
      { question: 'Is TypingWallah affiliated with any Italian assemblea or administration?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official bando, published on inPA for public concorsi.' }
    ],
    relatedExams: ['italy-concorso-amministrativo', 'france-greffier-secretariat', 'germany-justiz-schreibkraft']
  },
  'spain-cortes-generales': {
    id: 'spain-cortes-generales',
    name: 'Spain Cortes Generales',
    fullName: 'Spain Cuerpo Administrativo de las Cortes Generales Transcription Test (BOE Convocatoria)',
    shortTag: 'Spain Cortes',
    slug: 'spain-cortes-generales',
    conductedBy: 'Cortes Generales (Congreso de los Diputados y Senado), convocatoria published in the BOE',
    category: 'international',
    state: 'Spain',
    posts: ['Cuerpo Administrativo de las Cortes Generales'],
    typingRequired: true,
    skillTestType: 'BOE 2025: 10-Minute Transcription, Minimum 250 Net Pulsaciones a Minute, Error Penalises 5, Max 3 Percent Errors (10-Minute Practice Format)',
    overview:
      'Twenty-third international country on TypingWallah. This profile follows a verified official pattern instead of a generic country claim: the Cuerpo Administrativo de las Cortes Generales convocatoria published in the BOE on 30 June 2025 (BOE-A-2025-13262) sets a second, eliminatory exercise whose first part is a ten minute transcription at a minimum of two hundred fifty net pulsaciones (keystrokes) a minute, two thousand five hundred in total. Each erroneous pulsación penalises five pulsaciones, errors may not exceed three percent of gross pulsaciones, and net pulsaciones are gross minus penalties. The second part is office work in Word and Excel for up to sixty minutes. Spain counts pulsaciones, not words, and has no single national figure for other processes, so always verify your own convocatoria in the BOE. Practice here uses full-length original Spanish passages over ten minutes against the fifty words per minute equivalent benchmark with ninety seven percent accuracy, on a Spanish QWERTY keyboard with accents and ñ.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 10,
    accuracyRequirement: 'BOE 2025 standard: 250 net pulsaciones a minute for 10 minutes, each error penalises 5 pulsaciones, errors max 3 percent of gross. Practice benchmark here is 50 WPM equivalent Spanish at 97 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net pulsaciones = gross pulsaciones minus 5 per error (BOE 2025), shown as Net WPM equivalent (1 word is about 5 pulsaciones), with errors within 3 percent of gross',
    passageType: 'Parliamentary Administration and Transcription in Spanish (original full-length practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.boe.es',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'BOE-A-2025-13262: second exercise, first part, 10-minute transcription',
      'Minimum 250 net pulsaciones a minute, 2,500 net pulsaciones in total',
      'Each erroneous pulsación penalises 5 pulsaciones; errors max 3 percent of gross',
      'Second part is Word and Excel office work, up to 60 minutes'
    ],
    instructions: [
      'Practise the full ten minutes; 250 net pulsaciones a minute means 2,500 net pulsaciones, roughly 500 words.',
      'Keep errors within three percent of gross; each error also subtracts five pulsaciones.',
      'Aim above 270 net pulsaciones a minute in practice so 250 stays safe under exam pressure.',
      'Verify duration, penalty and format in your exact convocatoria in the BOE.'
    ],
    faqs: [
      { question: 'What typing speed do the Cortes Generales require?', answer: 'The 2025 BOE convocatoria (BOE-A-2025-13262) requires a 10-minute transcription at a minimum of 250 net pulsaciones a minute, 2,500 in total. Each erroneous pulsación penalises 5 pulsaciones and errors may not exceed 3 percent of gross pulsaciones. The second part is Word and Excel office work.' },
      { question: 'What are pulsaciones and how do they convert to WPM?', answer: 'Pulsaciones are keystrokes. Spain measures typing speed in pulsaciones per minute rather than words, and one word is about five pulsaciones, so 250 pulsaciones a minute is about 50 WPM and 225 is about 45 WPM.' },
      { question: 'Is TypingWallah affiliated with the Cortes Generales?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official convocatoria, published in the BOE.' }
    ],
    relatedExams: ['spain-auxiliar-administrativo', 'italy-assemblea-segreteria', 'france-greffier-secretariat']
  },
  'spain-auxiliar-administrativo': {
    id: 'spain-auxiliar-administrativo',
    name: 'Spain Auxiliar Administrativo',
    fullName: 'Spain Auxiliar Administrativo Local / Autonómico Typing Practice (Bases-Set Mecanografía)',
    shortTag: 'Spain Auxiliar',
    slug: 'spain-auxiliar-administrativo',
    conductedBy: 'Each ayuntamiento, diputación or comunidad autónoma through its own bases, published in the BOE or regional bulletin',
    category: 'international',
    state: 'Spain',
    posts: ['Auxiliar Administrativo', 'Administrativo', 'Auxiliar de Registro'],
    typingRequired: true,
    skillTestType: 'No Single National Figure; Local/Autonomic Bases Commonly 200-280 Net Pulsaciones a Minute (5-Minute Practice Format)',
    overview:
      'Twenty-third international country on TypingWallah, second Spain profile. Honest pattern first: Spain has no single national typing figure for auxiliar administrativo posts. Each ayuntamiento, diputación or comunidad autónoma writes its own minimum net pulsaciones, duration, error penalty and correction rules in its bases, and local or autonomic processes that still include mecanografía commonly report two hundred to two hundred eighty net pulsaciones a minute, often over ten minutes. Note also that the state Cuerpo General Auxiliar and Justicia Tramitación Procesal processes no longer include a typing exercise, testing knowledge and office software instead, so old figures circulating online may not apply to your process. Practice here uses a five minute Spanish format against a forty five words per minute benchmark, about two hundred twenty five pulsaciones a minute, with ninety five percent accuracy and original passages about bases, registro and citizen service. Spanish uses the Latin alphabet with accents and ñ on a Spanish QWERTY keyboard, so native practice is live now. Always verify the requirement in your exact bases.',
    qualifyingEnglishWpm: 45,
    durationMinutes: 5,
    accuracyRequirement: 'No single national figure; each bases sets its own minimum, commonly 200-280 net pulsaciones a minute locally. Practice benchmark here is 225 pulsaciones a minute (45 WPM) Spanish at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, shown with the pulsaciones equivalent (1 word is about 5 pulsaciones), with accuracy at or above 95 percent (practice evaluation; no official national cutoff)',
    passageType: 'Bases, Registro and Citizen Service in Spanish (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.boe.es',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national figure; every bases sets minimum, duration, penalty and correction rules',
      'Local/autonomic mecanografía commonly reports 200-280 net pulsaciones a minute',
      'State Auxiliar and Justicia processes no longer include a typing exercise',
      'Spanish 5-minute practice at the 225 pulsaciones a minute (45 WPM) / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 225 pulsaciones a minute means about 1,125 clean pulsaciones, roughly 225 words.',
      'Keep accuracy at ninety five percent or better; accents, ñ, file numbers and dates count strictly.',
      'Aim for 250 clean pulsaciones a minute in practice so the common local range stays safe.',
      'Verify duration, counting and penalties in your exact bases before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Spanish auxiliar administrativo need?', answer: 'There is no single national figure. Each ayuntamiento, diputación or comunidad autónoma sets its own minimum in its bases; local processes that still test mecanografía commonly report 200 to 280 net pulsaciones a minute. The state Auxiliar and Justicia processes no longer include a typing exercise.' },
      { question: 'Is Spanish typing available here?', answer: 'Yes. Spanish uses the Latin alphabet with accents and ñ on a Spanish QWERTY keyboard, so original Spanish passages about bases, registro and citizen service are live here, free and without login.' },
      { question: 'Is TypingWallah affiliated with any Spanish administration?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official bases, published in the BOE or your regional bulletin.' }
    ],
    relatedExams: ['spain-cortes-generales', 'italy-concorso-amministrativo', 'france-adjoint-administratif']
  },
  'brazil-concurso-administrativo': {
    id: 'brazil-concurso-administrativo',
    name: 'Brazil Concurso Administrativo',
    fullName: 'Brazil Concurso Administrativo Prova de Digitação (Edital-Set Toques Líquidos)',
    shortTag: 'Brazil Administrativo',
    slug: 'brazil-concurso-administrativo',
    conductedBy: 'Each órgão and its banca (FGV, Cebraspe, Vunesp and others) through the concurso edital',
    category: 'international',
    state: 'Brazil',
    posts: ['Agente Administrativo', 'Técnico Administrativo', 'Assistente Administrativo', 'Escrevente'],
    typingRequired: true,
    skillTestType: 'No Single National Minimum; Each Edital Sets Duration, Toques Líquidos Formula and Error Cost (10-Minute Practice Format)',
    overview:
      'Twenty-fourth international country on TypingWallah. Honest pattern first: Brazil has no single national typing minimum for concurso administrativo posts. Each órgão and its banca writes the duration, text length, toques líquidos formula and error cost in the edital. Published examples include the FGV format of about one thousand eight hundred characters in eleven minutes marked out of ten with zero point zero five deducted per divergent character, and editais that fix a minimum of one hundred to one hundred thirty toques líquidos a minute with two or three toques deducted per error. Brazil counts toques (keystrokes), not words, on an ABNT2 keyboard with accents and ç. Practice here uses a ten minute Portuguese format against a twenty four words per minute benchmark, about one hundred twenty toques líquidos a minute, with ninety five percent accuracy and original passages about edital, protocolo and citizen service. Always verify the requirement in your exact edital, published in the diário oficial or on the banca website.',
    qualifyingEnglishWpm: 24,
    durationMinutes: 10,
    accuracyRequirement: 'No single national minimum; each edital sets its own toques líquidos floor and error cost, commonly 100-130 toques líquidos a minute in published examples. Practice benchmark here is 120 toques líquidos a minute (24 WPM) Portuguese at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, shown with the toques líquidos equivalent (1 word is about 5 toques), with accuracy at or above 95 percent (practice evaluation; no official national cutoff)',
    passageType: 'Edital, Protocolo and Citizen Service in Portuguese (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.gov.br',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national minimum; every edital sets duration, formula and error cost',
      'FGV published format: about 1,800 characters in 11 minutes, mark out of 10, 0.05 deducted per divergent character',
      'Other editais fix 100-130 toques líquidos a minute, deducting 2-3 toques per error',
      'Portuguese 10-minute practice at the 120 toques líquidos a minute (24 WPM) / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full ten minutes; 120 toques líquidos a minute means about 1,200 clean toques, roughly 240 words.',
      'Keep accuracy at ninety five percent or better; accents, ç, process numbers and dates count strictly.',
      'Aim for 140 clean toques a minute in practice so common edital floors stay safe.',
      'Verify duration, counting and penalties in your exact edital before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Brazilian concurso administrativo require?', answer: 'There is no single national minimum. Each edital sets its own duration, toques líquidos formula and error cost; published examples range from the FGV mark-out-of-ten format (about 1,800 characters in 11 minutes, 0.05 per divergent character) to floors of 100-130 toques líquidos a minute.' },
      { question: 'Is Portuguese typing available here?', answer: 'Yes. Portuguese uses the Latin alphabet with accents and ç on an ABNT2 keyboard, so original Portuguese passages about edital, protocolo and citizen service are live here, free and without login.' },
      { question: 'Is TypingWallah affiliated with any Brazilian órgão or banca?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official edital, published in the diário oficial or on the banca website.' }
    ],
    relatedExams: ['brazil-escrivao-policia-civil', 'spain-auxiliar-administrativo', 'italy-concorso-amministrativo']
  },
  'brazil-escrivao-policia-civil': {
    id: 'brazil-escrivao-policia-civil',
    name: 'Brazil Escrivão Polícia Civil',
    fullName: 'Brazil Escrivão de Polícia Civil Prova Prática de Digitação (Edital-Set Toques Líquidos)',
    shortTag: 'Brazil Escrivão',
    slug: 'brazil-escrivao-policia-civil',
    conductedBy: 'Each Polícia Civil and its banca through the concurso edital',
    category: 'international',
    state: 'Brazil',
    posts: ['Escrivão de Polícia Civil', 'Agente de Polícia Civil'],
    typingRequired: true,
    skillTestType: 'Edital-Set Escrivão Standard; Published Examples 100-140 Toques Líquidos a Minute, Error Deducts 2-3 Toques (5-Minute Practice Format)',
    overview:
      'Twenty-fourth international country on TypingWallah, second Brazil profile. Escrivão de polícia civil is one of the Brazilian posts where the prova prática de digitação is most often eliminatory, because the daily work is lavrar autos and registering depoimentos without a single wrong name, date or document number. There is still no single national figure: published editais include one hundred twenty toques líquidos a minute in five minutes with two toques deducted per orthographic error, seven hundred toques líquidos in five minutes (one hundred forty a minute) reported for PCMG escrivão, and about two thousand characters in ten minutes with a minimum of one hundred toques líquidos a minute and three toques deducted per error in the PC-AL Cebraspe example. Practice here uses a five minute Portuguese format against a twenty eight words per minute benchmark, about one hundred forty toques líquidos a minute, with ninety seven percent accuracy and original passages about autos, depoimentos and edital strategy on an ABNT2 keyboard. Always verify the minimum and formula in your exact edital.',
    qualifyingEnglishWpm: 28,
    durationMinutes: 5,
    accuracyRequirement: 'Edital-set standard; published escrivão examples run 100-140 toques líquidos a minute with 2-3 toques deducted per error. Practice benchmark here is 140 toques líquidos a minute (28 WPM) Portuguese at 97 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes, shown with the toques líquidos equivalent (1 word is about 5 toques), with accuracy at or above 97 percent (practice evaluation; verify your edital formula)',
    passageType: 'Autos, Depoimentos and Police Records in Portuguese (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.gov.br',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national figure; every Polícia Civil edital sets minimum, duration and error cost',
      'Published examples: 120 toques líquidos a minute in 5 minutes (2 toques per error); 700 in 5 minutes reported for PCMG',
      'PC-AL Cebraspe example: about 2,000 characters in 10 minutes, minimum 100 toques líquidos a minute, error costs 3 toques',
      'Portuguese 5-minute practice at the 140 toques líquidos a minute (28 WPM) / 97 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 140 toques líquidos a minute means about 700 clean toques, roughly 140 words.',
      'Keep accuracy at ninety seven percent or better; names, dates and document numbers count strictly.',
      'Aim above 150 clean toques a minute in practice so edital floors stay safe under pressure.',
      'Verify duration, counting and penalties in your exact edital before applying.'
    ],
    faqs: [
      { question: 'What typing speed does an escrivão de polícia civil need?', answer: 'It depends on the edital. Published examples include 120 toques líquidos a minute in 5 minutes with 2 toques deducted per error, 700 toques líquidos in 5 minutes reported for PCMG escrivão, and a minimum of 100 toques líquidos a minute over about 2,000 characters in 10 minutes with 3 toques deducted per error.' },
      { question: 'What are toques líquidos and how do they convert to WPM?', answer: 'Toques are keystrokes, and toques líquidos are the net keystrokes after the edital error deduction. One word is about five toques, so 120 toques líquidos a minute is about 24 WPM and 140 is about 28 WPM.' },
      { question: 'Is TypingWallah affiliated with any Polícia Civil or banca?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official edital, published in the diário oficial or on the banca website.' }
    ],
    relatedExams: ['brazil-concurso-administrativo', 'spain-cortes-generales', 'france-greffier-secretariat']
  },
  'thailand-clerical-officer': {
    id: 'thailand-clerical-officer',
    name: 'Thailand Clerical Officer',
    fullName: 'Thailand Clerical Officer (เจ้าพนักงานธุรการ) Thai & English Typing Test (Announcement-Set)',
    shortTag: 'Thailand Clerical',
    slug: 'thailand-clerical-officer',
    conductedBy: 'Each Thai government agency through its own recruitment announcement (ประกาศรับสมัคร), OCSC (สำนักงาน ก.พ.) framework',
    category: 'international',
    state: 'Thailand',
    posts: ['เจ้าพนักงานธุรการ (Clerical Officer)', 'เจ้าหน้าที่ธุรการ', 'พนักงานราชการธุรการ'],
    typingRequired: true,
    skillTestType: 'Announcement-Set Standard; Published Example Thai 25 and English 25 Net Words a Minute, Old OCSC Formula 4 Keystrokes a Word, 10 Words Deducted per Wrong Word (5-Minute Practice Format)',
    overview:
      'Twenty-fifth international country on TypingWallah. Honest pattern first: Thailand has no single national typing cutoff. Each agency announcement sets its own figure. Published Secretariat of the House of Representatives examples ask a clerical officer for Thai twenty five and English twenty five net words a minute, while a government-employee clerical example asks Thai twenty and English fifteen. The old OCSC formula counts four Thai keystrokes as one word, five for English, and deducts ten words for every wrong word, so one mistake costs about forty keystrokes and accuracy matters more than raw speed. Whether that nineteen eighty two circular still applies was not verified on the OCSC site, so treat the formula as the classic counting method and your announcement as the authority. Thai script has no spaces between words, so practice passages here are spaced word by word for the simulator; type the spaces as shown and remember real exam text is unspaced. Practice uses a five minute Thai format on a Kedmanee keyboard against the twenty five net words a minute benchmark, scored with the OCSC deduction, with original passages about office documents and announcement strategy. Always verify the requirement in your exact announcement.',
    qualifyingEnglishWpm: 25,
    durationMinutes: 5,
    accuracyRequirement: 'Announcement-set standard; published clerical examples run Thai 20-25 and English 15-25 net words a minute. Old OCSC formula deducts 10 words per wrong word, so accuracy is decisive. Practice benchmark here is Thai 25 net words a minute with the OCSC deduction',
    supportedKeyboards: ['standard'],
    scoringMethod: 'OCSC-style net words = (Thai keystrokes / 4 - 10 x wrong words) / minutes (practice evaluation; verify your exact announcement)',
    passageType: 'Office Documents, Correspondence and Announcement Strategy in Thai, spaced word by word (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ocsc.go.th',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national cutoff; every agency announcement sets its own Thai and English figures',
      'Published clerical examples: Thai 25 / English 25 net words a minute; government-employee clerical Thai 20 / English 15',
      'Old OCSC formula: 4 Thai keystrokes = 1 word (5 for English), minus 10 words per wrong word',
      'Thai 5-minute spaced-word practice at the 25 net words a minute benchmark with OCSC deduction is live here'
    ],
    instructions: [
      'Practise the full five minutes; 25 net words a minute means about 500 clean Thai keystrokes with almost no wrong words.',
      'Protect accuracy first; one wrong word deducts ten words under the old OCSC formula.',
      'Use a Thai Kedmanee keyboard and type the spaces exactly as shown in practice passages.',
      'Verify Thai and English figures in your exact announcement before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Thai clerical officer need?', answer: 'It depends on the announcement. Published Secretariat of the House of Representatives examples ask Thai 25 and English 25 net words a minute for clerical officer, and Thai 20 / English 15 for a government-employee clerical post. There is no single national cutoff.' },
      { question: 'How does the old OCSC formula count Thai typing?', answer: 'Four Thai keystrokes count as one word (five for English), then ten words are deducted for every wrong word, and the result is divided by minutes. One mistake therefore costs about forty keystrokes, so accuracy beats raw speed. Whether the 1982 circular still applies was not verified on the OCSC site.' },
      { question: 'Is TypingWallah affiliated with OCSC or any Thai agency?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official announcement.' }
    ],
    relatedExams: ['thailand-meeting-report-officer', 'malaysia-spa-pembantu-tadbir', 'indonesia-cpns-admin']
  },
  'thailand-meeting-report-officer': {
    id: 'thailand-meeting-report-officer',
    name: 'Thailand Meeting Report Officer',
    fullName: 'Thailand Meeting Report Officer (เจ้าพนักงานจัดทำรายงานการประชุม) Thai Typing Test (Announcement-Set)',
    shortTag: 'Thailand Meeting Report',
    slug: 'thailand-meeting-report-officer',
    conductedBy: 'Each Thai government agency through its own recruitment announcement (ประกาศรับสมัคร), OCSC (สำนักงาน ก.พ.) framework',
    category: 'international',
    state: 'Thailand',
    posts: ['เจ้าพนักงานจัดทำรายงานการประชุม (Meeting Report Officer)', 'เจ้าหน้าที่จัดทำรายงานการประชุม'],
    typingRequired: true,
    skillTestType: 'Announcement-Set Standard; Published Example Thai 35 and English 25 Net Words a Minute, Old OCSC Formula 4 Keystrokes a Word, 10 Words Deducted per Wrong Word (5-Minute Practice Format)',
    overview:
      'Twenty-fifth international country on TypingWallah, second Thailand profile. The meeting-report officer records what happens in the meeting room accurately, completely and neutrally: who attended, who proposed what, and what the meeting resolved on each agenda item, with names, positions, budget figures and dates exact because the minutes are an official record. A published Secretariat of the House of Representatives example asks Thai thirty five and English twenty five net words a minute, well above general clerical figures, because the real work follows speakers who do not pause. The old OCSC formula counts four Thai keystrokes as one word and deducts ten words for every wrong word, so errors are very expensive in this post; whether that nineteen eighty two circular still applies was not verified on the OCSC site. Thai script has no spaces between words, so practice passages here are spaced word by word; type the spaces as shown and remember real text is unspaced. Practice uses a five minute Thai format on a Kedmanee keyboard against the thirty five net words a minute benchmark, scored with the OCSC deduction, with original passages about minutes, resolutions and records. Always verify the requirement in your exact announcement.',
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: 'Announcement-set standard; published meeting-report example Thai 35 and English 25 net words a minute. Old OCSC formula deducts 10 words per wrong word. Practice benchmark here is Thai 35 net words a minute with the OCSC deduction',
    supportedKeyboards: ['standard'],
    scoringMethod: 'OCSC-style net words = (Thai keystrokes / 4 - 10 x wrong words) / minutes (practice evaluation; verify your exact announcement)',
    passageType: 'Meeting Minutes, Resolutions and Official Records in Thai, spaced word by word (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ocsc.go.th',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national cutoff; every agency announcement sets its own Thai and English figures',
      'Published meeting-report example: Thai 35 / English 25 net words a minute',
      'Old OCSC formula: 4 Thai keystrokes = 1 word (5 for English), minus 10 words per wrong word',
      'Thai 5-minute spaced-word practice at the 35 net words a minute benchmark with OCSC deduction is live here'
    ],
    instructions: [
      'Practise the full five minutes; 35 net words a minute means about 700 clean Thai keystrokes with almost no wrong words.',
      'Protect accuracy first; one wrong word deducts ten words under the old OCSC formula.',
      'Use a Thai Kedmanee keyboard, type the spaces as shown, and train with names and figures.',
      'Verify Thai and English figures in your exact announcement before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Thai meeting-report officer need?', answer: 'A published Secretariat of the House of Representatives example asks Thai 35 and English 25 net words a minute. Each agency announcement sets its own figure, so verify yours.' },
      { question: 'Why is the meeting-report figure higher than clerical?', answer: 'The work records live meetings: speakers do not pause, and names, budget figures, dates and resolutions must be exact because the minutes are an official record that can be audited later.' },
      { question: 'Is TypingWallah affiliated with OCSC or any Thai agency?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official announcement.' }
    ],
    relatedExams: ['thailand-clerical-officer', 'indonesia-court-transcriber', 'korea-word-processor']
  },
  'vietnam-van-thu-hanh-chinh': {
    id: 'vietnam-van-thu-hanh-chinh',
    name: 'Vietnam Văn Thư / Hành Chính',
    fullName: 'Vietnam Văn Thư / Hành Chính Văn Phòng Vietnamese Typing Test (No Verified National Cutoff)',
    shortTag: 'Vietnam Văn Thư',
    slug: 'vietnam-van-thu-hanh-chinh',
    conductedBy: 'Each Vietnamese agency or employer through its own recruitment notice; Bộ Nội vụ (Ministry of Home Affairs) công chức framework',
    category: 'international',
    state: 'Vietnam',
    posts: ['Nhân viên văn thư', 'Chuyên viên hành chính văn phòng', 'Nhân viên lưu trữ'],
    typingRequired: true,
    skillTestType: 'No Verified National Cutoff; Công Chức Exam Has No Standard Typing Stage, Practice Benchmark 40 WPM Vietnamese at 95 Percent Accuracy (5-Minute Telex Practice Format)',
    overview:
      'Twenty-sixth international country on TypingWallah. Honest pattern first: Vietnam has no verified national typing cutoff. The công chức civil service exam has no standard typing stage; vòng một is multiple choice kiến thức chung and ngoại ngữ, vòng hai is a written professional paper, and văn thư and lưu trữ posts test professional content without publishing a speed figure. Competitor claims of a statutory thirty five WPM were not verified against an official source and are not repeated here. Real office work still needs speed: văn thư staff register, draft and archive công văn all day, and names, dates and document numbers must be exact. Practice here uses a five minute Vietnamese format with Telex input against a forty WPM benchmark at ninety five percent accuracy, with original passages about văn thư, công văn thể thức and lưu trữ số hóa. Tone marks are the real skill, especially dấu hỏi against dấu ngã. Always verify requirements in your exact recruitment notice.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No verified national cutoff; công chức exam has no standard typing stage. Practice benchmark here is 40 WPM Vietnamese at 95 percent accuracy with Telex input',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact recruitment notice)',
    passageType: 'Văn Thư, Công Văn Thể Thức and Lưu Trữ in Vietnamese with full diacritics (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.moha.gov.vn',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No verified national typing cutoff; the công chức exam has no standard typing stage',
      'Vòng 1 MCQ kiến thức chung + ngoại ngữ, vòng 2 written professional paper; no speed figure published',
      'Employer office work still needs fast, exact Vietnamese typing with Telex or VNI input',
      'Vietnamese 5-minute practice at the 40 WPM / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean Vietnamese words with tone marks exact.',
      'Use Telex or VNI input (UniKey) and protect dấu hỏi against dấu ngã.',
      'Names, dates and document numbers count strictly in văn thư work.',
      'Verify requirements in your exact recruitment notice before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Vietnam văn thư post need?', answer: 'No official national figure is published. The công chức exam has no standard typing stage, so any speed requirement comes from your exact recruitment notice or employer. Practice here benchmarks 40 WPM Vietnamese at 95 percent accuracy.' },
      { question: 'Is there a statutory 35 WPM rule for Vietnamese civil servants?', answer: 'That competitor claim was not verified against an official source. The published công chức format is vòng 1 multiple choice and vòng 2 a written professional paper, with no typing speed figure.' },
      { question: 'Is TypingWallah affiliated with Bộ Nội vụ or any Vietnamese agency?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official recruitment notice.' }
    ],
    relatedExams: ['vietnam-thu-ky-y-khoa', 'thailand-clerical-officer', 'malaysia-spa-pembantu-tadbir']
  },
  'vietnam-thu-ky-y-khoa': {
    id: 'vietnam-thu-ky-y-khoa',
    name: 'Vietnam Thư Ký / Thư Ký Y Khoa',
    fullName: 'Vietnam Thư Ký Văn Phòng / Thư Ký Y Khoa Vietnamese Typing Test (Employer-Set)',
    shortTag: 'Vietnam Thư Ký',
    slug: 'vietnam-thu-ky-y-khoa',
    conductedBy: 'Each Vietnamese hospital, clinic or employer through its own recruitment notice',
    category: 'international',
    state: 'Vietnam',
    posts: ['Thư ký văn phòng', 'Thư ký y khoa', 'Nhân viên hành chính bệnh viện'],
    typingRequired: true,
    skillTestType: 'Employer-Set Standard; Hospital Advert Evidence 50 Từ a Minute Ten-Finger, Practice Benchmark 50 WPM Vietnamese at 95 Percent Accuracy (5-Minute Telex Practice Format)',
    overview:
      'Twenty-sixth international country on TypingWallah, second Vietnam profile. Thư ký work is where Vietnamese typing speed is really tested by employers: thư ký văn phòng textbook standard runs sixty to seventy chữ a minute, job-spec examples ask about sixty từ a minute, and a hospital hành chính and thư ký y khoa advert asked fifty từ a minute ten-finger because reception desks process hundreds of patients with names, birth dates and bảo hiểm y tế card numbers that must be exact. There is still no verified national cutoff; each hospital or employer sets its own figure in its recruitment notice. Practice here uses a five minute Vietnamese format with Telex input against a fifty WPM benchmark at ninety five percent accuracy, with original passages about thư ký lịch họp, hồ sơ bệnh án điện tử and luyện tập kỷ luật. Protect tone marks and numbers first; one wrong digit in a card number causes real trouble at payment. Always verify the figure in your exact recruitment notice.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-set standard; hospital advert evidence 50 từ a minute ten-finger, textbook thư ký standard 60-70 chữ a minute. Practice benchmark here is 50 WPM Vietnamese at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact recruitment notice)',
    passageType: 'Thư Ký Văn Phòng, Hồ Sơ Bệnh Án and Luyện Tập in Vietnamese with full diacritics (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.moha.gov.vn',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Employer-set standard; no verified national typing cutoff',
      'Hospital thư ký y khoa advert evidence: 50 từ a minute, ten-finger typing',
      'Thư ký văn phòng textbook standard 60-70 chữ a minute; job specs around 60 từ a minute',
      'Vietnamese 5-minute practice at the 50 WPM / 95 percent benchmark is live here'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean Vietnamese words with tone marks exact.',
      'Use Telex or VNI input (UniKey); train names, birth dates and card numbers strictly.',
      'Accuracy beats raw speed in hồ sơ bệnh án work; one wrong digit blocks payment.',
      'Verify the speed figure in your exact hospital or employer recruitment notice.'
    ],
    faqs: [
      { question: 'What typing speed does a thư ký y khoa need?', answer: 'It is employer-set. A hospital hành chính / thư ký y khoa advert asked 50 từ a minute ten-finger, and thư ký văn phòng textbooks put the professional standard at 60-70 chữ a minute. Verify your exact recruitment notice.' },
      { question: 'Why is the thư ký benchmark higher than văn thư?', answer: 'Reception and biên bản work happens live: patients queue at peak hours and meeting minutes must be finished the same day, so employers test speed directly.' },
      { question: 'Is TypingWallah affiliated with any Vietnamese hospital or agency?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules and requirements in your official recruitment notice.' }
    ],
    relatedExams: ['vietnam-van-thu-hanh-chinh', 'indonesia-court-transcriber', 'thailand-meeting-report-officer']
  },
  'kenya-psc-office-administrator': {
    id: 'kenya-psc-office-administrator',
    name: 'Kenya PSC Office Administrator',
    fullName: 'Kenya Assistant Office Administrator KNEC Typewriting III English Typing Test (50 WPM)',
    shortTag: 'Kenya PSC Admin',
    slug: 'kenya-psc-office-administrator',
    conductedBy: 'Public Service Commission, county public service boards and state corporations through their own adverts; KNEC Business Education certificates',
    category: 'international',
    state: 'Kenya',
    posts: ['Assistant Office Administrator III', 'Office Administrative Assistant', 'Personal Secretary'],
    typingRequired: true,
    skillTestType: 'KNEC Certificate Ladder; Adverts Ask Typewriting III 50 WPM or Computerised Document Processing III with Shorthand II 80 WPM, Practice Benchmark 50 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Twenty-seventh international country on TypingWallah. Honest pattern first: Kenya typing runs through the KNEC Business Education Single and Group Certificates ladder, Typewriting One at thirty words a minute, Typewriting Two at forty and Typewriting Three at fifty, alongside shorthand grades. There is no separate national typing exam day; the KNEC certificate is the gate and each advert sets the level. Public Service Commission, county and state corporation adverts for Assistant Office Administrator Three repeatedly ask for Typewriting Three at fifty words a minute or Computerised Document Processing Three, with Shorthand Two at eighty words a minute and subjects such as Business English, Office Practice, Secretarial Duties, Commerce and Office Management, or a KNEC Diploma in Secretarial Studies. Practice here uses a five minute English format against the fifty WPM benchmark at ninety five percent accuracy, with original passages about registries, county correspondence and minutes. This practice is not a KNEC certificate, and Kiswahili practice is planned later. Always verify the exact requirements in your official advert.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'KNEC Typewriting III standard 50 w.p.m. asked in Assistant Office Administrator adverts. Practice benchmark here is 50 WPM English at 95 percent accuracy; practice is not a KNEC certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Registry, County Correspondence and Minutes in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.publicservice.go.ke',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'KNEC certificate ladder: Typewriting I 30, II 40, III 50 w.p.m.; no separate national typing exam day',
      'Assistant Office Administrator adverts ask Typewriting III 50 w.p.m. or Computerised Document Processing III',
      'Shorthand II 80 w.p.m. plus Business English, Office Practice, Secretarial Duties, Commerce, Office Management',
      'English 5-minute practice at the 50 WPM / 95 percent benchmark is live here; Kiswahili planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean English words.',
      'Train file references, dates, names and amounts in shillings strictly.',
      'Remember this practice is not a KNEC certificate; the certificate examination is the real gate.',
      'Verify the exact subjects and speeds in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Kenya Assistant Office Administrator need?', answer: 'Adverts repeatedly ask for KNEC Typewriting III at 50 w.p.m. or Computerised Document Processing III, with Shorthand II at 80 w.p.m. and related Business Education subjects, or a KNEC Diploma in Secretarial Studies. Verify your exact advert.' },
      { question: 'Does this practice give me a KNEC certificate?', answer: 'No. TypingWallah is free practice only. The KNEC Business Education examination and certificate remain the official gate for these posts.' },
      { question: 'Is TypingWallah affiliated with the Public Service Commission or KNEC?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['kenya-secretary-copy-typist', 'south-africa-dpsa-admin', 'south-africa-ocj-court-typist']
  },
  'kenya-secretary-copy-typist': {
    id: 'kenya-secretary-copy-typist',
    name: 'Kenya Secretary / Copy Typist',
    fullName: 'Kenya Secretary KNEC Typewriting II English Typing Test (40 WPM)',
    shortTag: 'Kenya Secretary',
    slug: 'kenya-secretary-copy-typist',
    conductedBy: 'Each Kenyan ministry, county, university or employer through its own advert; KNEC Business Education certificates',
    category: 'international',
    state: 'Kenya',
    posts: ['Secretary', 'Copy Typist', 'Clerical Officer'],
    typingRequired: true,
    skillTestType: 'KNEC Certificate Ladder; Secretary Adverts Ask Typewriting II 40 WPM, Copy Typist Typewriting I 30 WPM, Practice Benchmark 40 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Twenty-seventh international country on TypingWallah, second Kenya profile. Secretary and copy typist posts sit on the same KNEC Business Education ladder: Typewriting One at thirty words a minute for entry copy typist work, Typewriting Two at forty for secretary adverts, and Typewriting Three at fifty for Assistant Office Administrator grades. Each ministry, county, university or employer advert sets the exact level and subjects, so there is no single national typing exam day to prepare for; the certificate grade in the advert is the authority. Practice here uses a five minute English format against the forty WPM Typewriting Two benchmark at ninety five percent accuracy, with original passages about the secretary diary, copy typing and building speed from thirty to forty. This practice is not a KNEC certificate, and Kiswahili practice is planned later. Always verify the exact requirements in your official advert.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'KNEC Typewriting II standard 40 w.p.m. asked in Secretary adverts; Copy Typist Typewriting I is 30 w.p.m. Practice benchmark here is 40 WPM English at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Secretary Diary, Copy Typing and Speed Building in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.publicservice.go.ke',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'KNEC ladder: Copy Typist Typewriting I 30 w.p.m., Secretary Typewriting II 40 w.p.m.',
      'Each advert sets the exact certificate level and subjects; no single national typing exam day',
      'Typewriting III 50 w.p.m. is the next grade for Assistant Office Administrator posts',
      'English 5-minute practice at the 40 WPM / 95 percent benchmark is live here; Kiswahili planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean English words.',
      'Proofread names, dates, times and amounts before printing any document.',
      'Remember this practice is not a KNEC certificate.',
      'Verify the exact certificate level in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Kenya Secretary need?', answer: 'Secretary adverts commonly ask for KNEC Typewriting II at 40 w.p.m., while Copy Typist posts ask Typewriting I at 30 w.p.m. The exact level is set by each advert.' },
      { question: 'How do I move from Copy Typist to Office Administrator?', answer: 'Climb the KNEC ladder: Typewriting I 30, II 40 and III 50 w.p.m., with shorthand and Business Education subjects for the higher grades. Practice here benchmarks each typing speed.' },
      { question: 'Is TypingWallah affiliated with KNEC or any Kenyan employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['kenya-psc-office-administrator', 'south-africa-dpsa-admin', 'malaysia-spa-pembantu-tadbir']
  },
  'nigeria-confidential-secretary': {
    id: 'nigeria-confidential-secretary',
    name: 'Nigeria Confidential Secretary',
    fullName: 'Nigeria Confidential Secretary Shorthand 100 / Typewriting 50 English Typing Test (50 WPM)',
    shortTag: 'Nigeria Confidential Sec.',
    slug: 'nigeria-confidential-secretary',
    conductedBy: 'Federal ministries, universities and agencies through their own adverts; Scheme of Service grades, RSA and Civil Service Training School certificates',
    category: 'international',
    state: 'Nigeria',
    posts: ['Confidential Secretary Grade III', 'Confidential Secretary Grade II', 'Confidential Secretary I'],
    typingRequired: true,
    skillTestType: 'Scheme of Service Certificate Ladder; Grade IV Shorthand/Typewriting 80/35, Grade III 100/50, Grade II 120/60 WPM, Practice Benchmark 50 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Twenty-eighth international country on TypingWallah. Honest pattern first: Nigeria typing runs through the Scheme of Service certificate ladder, not a single national typing exam day. Confidential Secretary Grade Four asks shorthand and typewriting at eighty and thirty five words a minute, Grade Three at one hundred and fifty, and Grade Two at one hundred and twenty and sixty, through RSA, Civil Service Training School or OND and HND Secretarial Studies routes. Federal university adverts repeatedly print shorthand between one hundred and one hundred and twenty with typing at fifty for confidential secretary posts. Shorthand is a separate skill and is not practised in this simulator. Practice here uses a five minute English format against the fifty WPM typewriting benchmark at ninety five percent accuracy, with original passages about the federal registry, university secretariat and minutes. This practice is not a certificate, and Hausa, Yoruba and Igbo practice is planned later. Always verify the exact grade, speeds and qualifications in your official advert.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Scheme of Service Confidential Secretary Grade III typewriting 50 w.p.m. with shorthand 100 w.p.m.; Grade II is 120/60. Practice benchmark here is 50 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Federal Registry, University Secretariat and Minutes in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ohcsf.gov.ng',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Scheme of Service ladder: Confidential Secretary IV shorthand/typewriting 80/35, III 100/50, II 120/60 w.p.m.',
      'Federal university adverts repeatedly ask shorthand 100-120 with typing 50 w.p.m.',
      'No single national typing exam day; the grade in the advert or scheme is the authority',
      'English 5-minute practice at the 50 WPM / 95 percent benchmark is live here; shorthand separate, Hausa/Yoruba/Igbo planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean English words.',
      'Train file references, dates, names, grade levels and amounts in naira strictly.',
      'Remember shorthand is a separate skill and this practice is not a certificate.',
      'Verify the exact grade and speeds in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Nigeria Confidential Secretary need?', answer: 'The Scheme of Service ladder is Grade IV shorthand/typewriting 80/35 w.p.m., Grade III 100/50 and Grade II 120/60. Federal university adverts commonly print shorthand 100-120 with typing 50. Verify your exact advert.' },
      { question: 'Does this practice give me a secretarial certificate?', answer: 'No. TypingWallah is free practice only. RSA, Civil Service Training School or OND/HND Secretarial Studies certificates remain the official gate, and shorthand is tested separately.' },
      { question: 'Is TypingWallah affiliated with any Nigerian ministry or university?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['nigeria-typist-secretariat-assistant', 'kenya-psc-office-administrator', 'kenya-secretary-copy-typist']
  },
  'nigeria-typist-secretariat-assistant': {
    id: 'nigeria-typist-secretariat-assistant',
    name: 'Nigeria Typist / Secretariat Assistant',
    fullName: 'Nigeria Typist Grade II 35 to Grade I 50 English Typing Test (40 WPM Practice Benchmark)',
    shortTag: 'Nigeria Typist',
    slug: 'nigeria-typist-secretariat-assistant',
    conductedBy: 'Each Nigerian ministry, university, agency or local government through its own advert; Scheme of Service Typist cadre',
    category: 'international',
    state: 'Nigeria',
    posts: ['Typist Grade II', 'Typist Grade I', 'Secretarial Assistant'],
    typingRequired: true,
    skillTestType: 'Scheme of Service Typist Ladder; Entry Typewriting 25, Typist Grade II 35, Typist Grade I 50 WPM, Practice Benchmark 40 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Twenty-eighth international country on TypingWallah, second Nigeria profile. The Typist cadre sits on the same Scheme of Service ladder: entry grades ask typewriting at twenty five words a minute, Typist Grade Two at thirty five and Typist Grade One at fifty, through RSA, WAEC or state secretarial institution certificates. Secretarial assistant posts commonly sit around the thirty five word standard. Each ministry, university, agency or local government advert sets the exact grade and certificate, so there is no single national typing exam day; the advert is the authority. Practice here uses a five minute English format against a forty WPM benchmark at ninety five percent accuracy, above the grade two figure and on the road to grade one fifty, with original passages about the daily diary, careful checking and speed building. This practice is not a certificate, and Hausa, Yoruba and Igbo practice is planned later. Always verify the exact requirements in your official advert.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Scheme of Service Typist ladder 25 entry, 35 Grade II, 50 Grade I w.p.m. Practice benchmark here is 40 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Daily Diary, Copy Typing and Speed Building in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ohcsf.gov.ng',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Typist ladder: entry typewriting 25, Grade II 35, Grade I 50 w.p.m.',
      'Each advert sets the exact grade and certificate; no single national typing exam day',
      'Confidential Secretary grades add shorthand 80-120 w.p.m. as a separate skill',
      'English 5-minute practice at the 40 WPM / 95 percent benchmark is live here; Hausa/Yoruba/Igbo planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean English words.',
      'Proofread names, dates, times, file references and amounts before printing.',
      'Remember this practice is not a certificate; the grade certificate is the gate.',
      'Verify the exact grade in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Nigeria Typist need?', answer: 'The Scheme of Service Typist ladder is about 25 w.p.m. at entry grades, 35 at Typist Grade II and 50 at Typist Grade I. The exact grade is set by each advert.' },
      { question: 'How do I move from Typist to Confidential Secretary?', answer: 'Climb the ladder to 50 w.p.m. typewriting and add shorthand: Confidential Secretary Grade IV is 80/35, Grade III 100/50 and Grade II 120/60 shorthand/typewriting. Practice here benchmarks the typing speeds.' },
      { question: 'Is TypingWallah affiliated with any Nigerian employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['nigeria-confidential-secretary', 'kenya-secretary-copy-typist', 'south-africa-dpsa-admin']
  },
  'ghana-civil-service-secretary': {
    id: 'ghana-civil-service-secretary',
    name: 'Ghana Civil Service Secretary',
    fullName: 'Ghana Civil Service Secretary / Stenographer English Typing Test (50 WPM)',
    shortTag: 'Ghana Secretary',
    slug: 'ghana-civil-service-secretary',
    conductedBy: 'Ministries, departments and agencies through their own adverts; Office of the Head of the Civil Service and Government Secretarial School training',
    category: 'international',
    state: 'Ghana',
    posts: ['Secretary', 'Stenographer Secretary', 'Senior Secretary'],
    typingRequired: true,
    skillTestType: 'Advert-Assessed Typing; Public Service Secretary Adverts Have Printed 50 WPM with Typing Skills Assessment, Practice Benchmark 50 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Twenty-ninth international country on TypingWallah. Honest pattern first: Ghana has no single national typing exam day. The Office of the Head of the Civil Service runs the Government Secretarial School in Accra, established in nineteen fifty two, which trains the secretarial class of ministries, departments and agencies in shorthand, typing and English, with regional branches supporting in-service grades. Public service secretary adverts have printed a typing speed of fifty words a minute, with candidates assessed on typing skills alongside HND Secretaryship and Management or degree routes. Exact grade figures are set by each official advert, so the advert is the authority and Nigerian grade figures must not be copied onto Ghana. Shorthand is a separate skill and is not practised in this simulator. Practice here uses a five minute English format against the fifty WPM benchmark at ninety five percent accuracy, with original passages about the ministry registry, secretarial training and minutes. This practice is not a certificate, and Twi, Ga and Ewe practice is planned later. Always verify the exact speed, qualifications and assessment in your official advert.',
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: 'Public service secretary adverts have printed typing speed 50 w.p.m. with typing skills assessment. Practice benchmark here is 50 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Ministry Registry, Secretarial Training and Minutes in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://ohcs.gov.gh',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No single national typing exam day; each ministry, department or agency advert is the authority',
      'Government Secretarial School (Accra, est. 1952) trains the Secretarial Class in shorthand, typing and English',
      'Public service secretary adverts have printed typing speed 50 w.p.m. with typing skills assessment',
      'English 5-minute practice at the 50 WPM / 95 percent benchmark is live here; shorthand separate, Twi/Ga/Ewe planned later'
    ],
    instructions: [
      'Practise the full five minutes; 50 WPM means about 250 clean English words.',
      'Train file references, dates, names, grade levels and amounts in cedis strictly.',
      'Remember shorthand is a separate skill and this practice is not a certificate.',
      'Verify the exact speed and qualifications in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Ghana Civil Service Secretary need?', answer: 'Public service secretary adverts have printed a typing speed of 50 w.p.m. with candidates assessed on typing skills, alongside secretaryship qualifications. Exact figures are set by each advert, so verify yours.' },
      { question: 'Does this practice give me a secretarial certificate?', answer: 'No. TypingWallah is free practice only. Government Secretarial School training and the qualifications in the official advert remain the gate, and shorthand is a separate skill.' },
      { question: 'Is TypingWallah affiliated with OHCS or any Ghanaian employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['ghana-typist-records-assistant', 'nigeria-confidential-secretary', 'kenya-secretary-copy-typist']
  },
  'ghana-typist-records-assistant': {
    id: 'ghana-typist-records-assistant',
    name: 'Ghana Typist / Records Assistant',
    fullName: 'Ghana Typist / Records Assistant English Typing Test (40 WPM Practice Benchmark)',
    shortTag: 'Ghana Typist',
    slug: 'ghana-typist-records-assistant',
    conductedBy: 'Each Ghanaian ministry, department, agency or local authority through its own advert',
    category: 'international',
    state: 'Ghana',
    posts: ['Typist', 'Records Assistant', 'Registry Assistant'],
    typingRequired: true,
    skillTestType: 'Advert-Set Typist and Records Work; Practice Benchmark 40 WPM English at 95 Percent Accuracy on the Road to Secretary 50 WPM (5-Minute Practice Format)',
    overview:
      'Twenty-ninth international country on TypingWallah, second Ghana profile. Typist and records assistant work sits below the secretary grades: daily letters, notices, reports, filing, retrieval and careful checking in ministries, departments, agencies and local authorities. There is no single national typing exam day for these posts and no verified official grade figure is claimed here; each advert sets its own requirements, while secretary adverts above this level have printed fifty words a minute. Practice here therefore uses a five minute English format against a forty WPM benchmark at ninety five percent accuracy, a solid foundation on the road to fifty, with original passages about the records office, careful checking and speed building. This practice is not a certificate, and Twi, Ga and Ewe practice is planned later. Always verify the exact requirements in your official advert.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No verified official typist grade figure claimed; secretary adverts have printed 50 w.p.m. Practice benchmark here is 40 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Records Office, Copy Typing and Speed Building in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://ohcs.gov.gh',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Typist and records work is advert-set; no single national typing exam day',
      'No verified official typist grade figure is claimed here; the advert is the authority',
      'Secretary posts above this level have printed 50 w.p.m. in public service adverts',
      'English 5-minute practice at the 40 WPM / 95 percent benchmark is live here; Twi/Ga/Ewe planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean English words.',
      'Proofread names, dates, times, file references and amounts before printing.',
      'Remember this practice is not a certificate; advert qualifications are the gate.',
      'Verify the exact requirements in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does a Ghana Typist or Records Assistant need?', answer: 'No single verified official figure is claimed here because each advert sets its own requirement. Secretary posts above this level have printed 50 w.p.m.; 40 WPM at 95 percent accuracy is the practice foundation here.' },
      { question: 'How do I move from Typist to Secretary in Ghana?', answer: 'Build typing towards 50 w.p.m., add shorthand and secretarial qualifications such as Government Secretarial School training or HND Secretaryship and Management, and verify each advert. Practice here benchmarks the typing speeds.' },
      { question: 'Is TypingWallah affiliated with any Ghanaian employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['ghana-civil-service-secretary', 'nigeria-typist-secretariat-assistant', 'south-africa-dpsa-admin']
  },
  'egypt-admin-data-entry': {
    id: 'egypt-admin-data-entry',
    name: 'Egypt Admin / Data Entry',
    fullName: 'Egypt Admin / Data Entry English Typing Test (40 WPM Practice Benchmark)',
    shortTag: 'Egypt Admin',
    slug: 'egypt-admin-data-entry',
    conductedBy: 'Each Egyptian ministry, agency, university, hospital or company through its own advert; Central Agency for Organization and Administration framework for government posts',
    category: 'international',
    state: 'Egypt',
    posts: ['Admin Assistant', 'Data Entry Operator', 'Registry Clerk'],
    typingRequired: true,
    skillTestType: 'Advert-Set Admin and Data Entry Work; Adverts Ask Good Typing Speed with High Accuracy plus Arabic and English, Practice Benchmark 40 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Thirtieth international country on TypingWallah. Honest pattern first: Egypt has no verified single national typing standard and no published national typing cutoff is claimed here. Government clerical hiring is agency-wise under the Central Agency for Organization and Administration framework, while Cairo admin and data entry adverts commonly ask for good typing speed with high accuracy, spreadsheet skills and Arabic plus English, without printing an exact speed figure. Practice here therefore uses a five minute English format against a forty WPM benchmark at ninety five percent accuracy, with original passages about data entry, the registry desk and careful checking. Arabic typing on the Arabic 101 layout is planned later and is not claimed as live. This practice is not a certificate. Always verify the exact speed, languages and qualifications in your official advert.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'No verified national typing figure claimed; adverts ask good speed with high accuracy plus Arabic and English. Practice benchmark here is 40 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Data Entry, Registry Desk and Careful Checking in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://cao.gov.eg',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'No verified single national typing standard; each advert is the authority',
      'Government clerical hiring is agency-wise under the CAOA framework',
      'Adverts ask good typing speed with high accuracy, spreadsheets, Arabic and English',
      'English 5-minute practice at the 40 WPM / 95 percent benchmark is live here; Arabic planned later'
    ],
    instructions: [
      'Practise the full five minutes; 40 WPM means about 200 clean English words.',
      'Train national numbers, dates, names, governorates and amounts in pounds strictly.',
      'Remember Arabic typing is planned later and this practice is not a certificate.',
      'Verify the exact requirements in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does an Egypt Admin or Data Entry officer need?', answer: 'No single verified national figure is claimed here because each advert sets its own requirement. Adverts commonly ask for good typing speed with high accuracy plus Arabic and English; 40 WPM at 95 percent accuracy is the practice benchmark here.' },
      { question: 'Is Arabic typing available here?', answer: 'Not yet. Arabic typing uses the Arabic 101 layout and is planned later. English practice is live now and no Arabic claim is made until it is verified.' },
      { question: 'Is TypingWallah affiliated with CAOA or any Egyptian employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['egypt-bilingual-secretary-executive-assistant', 'saudi-admin-data-entry', 'uae-admin-document-controller']
  },
  'egypt-bilingual-secretary-executive-assistant': {
    id: 'egypt-bilingual-secretary-executive-assistant',
    name: 'Egypt Bilingual Secretary / Executive Assistant',
    fullName: 'Egypt Bilingual Secretary / Executive Assistant English Typing Test (45 WPM Practice Benchmark)',
    shortTag: 'Egypt Secretary',
    slug: 'egypt-bilingual-secretary-executive-assistant',
    conductedBy: 'Each Egyptian ministry, university, embassy, international organisation or company through its own advert',
    category: 'international',
    state: 'Egypt',
    posts: ['Bilingual Secretary', 'Executive Assistant', 'Executive Secretary'],
    typingRequired: true,
    skillTestType: 'Employer-Set Bilingual Secretary Work; Fluent Arabic and English Commonly Required, Practice Benchmark 45 WPM English at 95 Percent Accuracy (5-Minute Practice Format)',
    overview:
      'Thirtieth international country on TypingWallah, second Egypt profile. Bilingual secretary and executive assistant posts in Cairo support directors, deans, ambassadors and chief executives in ministries, universities, embassies and international organisations. Employers commonly require fluent Arabic and English, confident computer skills and polished correspondence, while exact typing figures are set by each advert rather than by one national standard, and no verified national figure is claimed here. Practice here uses a five minute English format against a forty five WPM benchmark at ninety five percent accuracy, with original passages about the executive office, minutes and career progression. Arabic typing on the Arabic 101 layout is planned later and is not claimed as live. This practice is not a certificate. Always verify the exact languages, speed and qualifications in your official advert.',
    qualifyingEnglishWpm: 45,
    durationMinutes: 5,
    accuracyRequirement: 'No verified national typing figure claimed; fluent Arabic and English commonly required. Practice benchmark here is 45 WPM English at 95 percent accuracy; practice is not a certificate',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = gross words minus mistake words, divided by minutes, with a 95 percent accuracy gate (practice evaluation; verify your exact advert)',
    passageType: 'Executive Office, Minutes and Bilingual Correspondence in English (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://cao.gov.eg',
    notificationDate: '2026-12-28',
    lastVerified: '2026-12-28',
    status: 'Active',
    patternSummary: [
      'Bilingual secretary work is employer-set; no single national typing standard',
      'Fluent Arabic and English, computer skills and polished correspondence commonly required',
      'No verified national typing figure is claimed here; the advert is the authority',
      'English 5-minute practice at the 45 WPM / 95 percent benchmark is live here; Arabic planned later'
    ],
    instructions: [
      'Practise the full five minutes; 45 WPM means about 225 clean English words.',
      'Train titles, names, dates, reference numbers and amounts in pounds strictly.',
      'Remember Arabic typing is planned later and this practice is not a certificate.',
      'Verify the exact requirements in your official advert before applying.'
    ],
    faqs: [
      { question: 'What typing speed does an Egypt Bilingual Secretary need?', answer: 'No single verified national figure is claimed here because each advert sets its own requirement. Employers commonly require fluent Arabic and English; 45 WPM English at 95 percent accuracy is the practice benchmark here.' },
      { question: 'Is Arabic typing available here?', answer: 'Not yet. Arabic typing uses the Arabic 101 layout and is planned later. English practice is live now and no Arabic claim is made until it is verified.' },
      { question: 'Is TypingWallah affiliated with any Egyptian employer?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify requirements in your official advert.' }
    ],
    relatedExams: ['egypt-admin-data-entry', 'saudi-bilingual-secretary-document-controller', 'ghana-civil-service-secretary']
  },

  'usa-911-dispatcher': {
    id: 'usa-911-dispatcher',
    name: 'USA 911 Dispatcher',
    fullName: 'USA 911 / Public Safety Dispatcher Typing Test',
    shortTag: '911 Dispatcher',
    slug: 'usa-911-dispatcher',
    conductedBy: 'City / County / State Public Safety Answering Points, United States',
    category: 'international',
    state: 'United States',
    posts: ["911 Dispatcher", "Public Safety Dispatcher", "Police Dispatcher"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'There is no national 911 dispatcher typing standard in the USA. Each agency prints its own bar in its job announcement; published minimums commonly run 30 to 45 net WPM, with many state and metro agencies at 40 net WPM, often inside a proctored battery such as CritiCall-style keyboarding and data entry. Practice here is a 5-minute English copy test at a 40 WPM / 95 percent benchmark; audio data entry and multitasking modules are separate and this score is not a certificate. Always verify your exact agency announcement.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Agency-set: commonly 30-45 net WPM, many agencies 40 net WPM; practice benchmark 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Emergency Call Notes and Accurate Addresses, Listening, Typing and Staying Calm, Names, Numbers and Locations Under Pressure (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.chp.ca.gov',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["No national standard; the agency announcement is the authority", "Published minimums commonly 30-45 net WPM; state/metro agencies often 40", "Real screening may add audio data entry, multitasking and CAD fields", "Practice benchmark here: 40 WPM English, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed do USA 911 dispatchers need?', answer: 'It depends on the agency. Published minimums commonly run 30 to 45 net WPM, with many agencies at 40. Read your exact announcement.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["usa-federal-clerk", "usa-california", "uk-police-call-handler"]
  },

  'uk-legal-secretary': {
    id: 'uk-legal-secretary',
    name: 'UK Legal Secretary',
    fullName: 'UK Legal Secretary / Audio Typist Typing Test',
    shortTag: 'Legal Secretary',
    slug: 'uk-legal-secretary',
    conductedBy: 'Law firms and legal departments, United Kingdom',
    category: 'international',
    state: 'United Kingdom',
    posts: ["Legal Secretary", "Legal PA", "Audio Typist"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'UK legal secretary roles are employer-set, with no single national typing exam. Published law-firm adverts commonly ask for audio and copy typing of at least 60 WPM with excellent accuracy, and some ask 65-70 WPM. Practice here is 5-minute English copy typing at a 60 WPM / 95 percent benchmark; digital dictation is a separate skill and audio practice is planned later. Always verify your exact advert.',
    qualifyingEnglishWpm: 60,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-set: legal secretary adverts commonly 60-70 WPM audio/copy; practice benchmark 60 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Legal Correspondence and Case Files, Dictation Discipline and Document Accuracy, Court Dates, Clients and Confidential Records (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.lawsociety.org.uk',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["No national exam; each firm sets its standard", "Adverts commonly ask 60 WPM minimum, some 65-70", "Work is digital dictation plus copy typing of legal documents", "Practice benchmark here: 60 WPM English copy, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed does a UK legal secretary need?', answer: 'Published adverts commonly ask at least 60 WPM audio and copy typing with excellent accuracy; some firms ask 65-70. Check your exact advert.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["uk-nhs-medical-secretary", "uk-police-call-handler", "ireland-hse-medical-legal-secretary"]
  },

  'canada-911-call-taker': {
    id: 'canada-911-call-taker',
    name: 'Canada 911 Call Taker',
    fullName: 'Canada 911 Call Taker / RCMP Telecommunications Operator Typing Test',
    shortTag: '911 Call Taker',
    slug: 'canada-911-call-taker',
    conductedBy: 'RCMP and municipal 911 centres, Canada',
    category: 'international',
    state: 'Canada',
    posts: ["911 Call Taker", "Telecommunications Operator", "Emergency Communicator"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Canadian 911 centres each set their own typing standard. Published minimums run from 35 WPM to 45 WPM, most centres ask 40 WPM, and the RCMP asks 40 net words per minute with less than 5 percent error rate in its postings, tested alongside CritiCall-style modules. Practice here is 5-minute English copy typing at 40 WPM / 95 percent; listening, multitasking and map modules are separate. Always verify your exact centre posting.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Centre-set: published 35-45 WPM, most 40; RCMP 40 net WPM with under 5 percent errors; practice benchmark 40/95',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Emergency Calls Across Canadian Communities, Addresses, Phone Numbers and Clear Notes, Calm Communication in Both Official Languages (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://rcmp.ca',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Each 911 centre sets its own standard; published range 35-45 WPM", "RCMP: 40 net WPM, less than 5 percent error rate", "Screening may add CritiCall listening, memory and multitasking", "Practice benchmark here: 40 WPM English, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed do Canada 911 call takers need?', answer: 'Published minimums run 35 to 45 WPM depending on the centre, most ask 40, and the RCMP asks 40 net WPM with under 5 percent errors.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["canada-federal-secretary", "usa-911-dispatcher", "uk-police-call-handler"]
  },

  'canada-medical-transcriptionist': {
    id: 'canada-medical-transcriptionist',
    name: 'Canada Medical Transcriptionist',
    fullName: 'Canada Medical Transcriptionist / Medical Stenographer Typing Test',
    shortTag: 'Medical Transcriptionist',
    slug: 'canada-medical-transcriptionist',
    conductedBy: 'Health authorities and hospitals, Canada',
    category: 'international',
    state: 'Canada',
    posts: ["Medical Transcriptionist", "Medical Stenographer", "Medical Editor"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Canadian medical transcriptionist roles are employer-set. Health-authority postings in British Columbia commonly require the ability to keyboard at 60 WPM together with graduation from an approved medical transcription program and related experience; some editor roles ask more. Practice here is 5-minute English copy typing at 60 WPM / 95 percent; medical dictation listening and terminology training are separate and audio practice is planned later. Always verify your exact posting.',
    qualifyingEnglishWpm: 60,
    durationMinutes: 5,
    accuracyRequirement: 'Employer-set: health-authority postings commonly keyboard 60 WPM; practice benchmark 60 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Medical Reports and Careful Terminology, Imaging, Clinics and Accurate Records, Patient Safety Begins With Correct Words (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.vch.ca',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["No national exam; each health authority sets requirements", "BC health postings commonly require keyboarding at 60 WPM", "Approved transcription program and experience usually required", "Practice benchmark here: 60 WPM English copy, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed do Canada medical transcriptionists need?', answer: 'Health-authority postings commonly require keyboarding at 60 WPM, plus an approved program and experience. Check your exact posting.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["canada-federal-secretary", "canada-911-call-taker", "uk-nhs-medical-secretary"]
  },

  'australia-triple-zero-call-taker': {
    id: 'australia-triple-zero-call-taker',
    name: 'Australia Triple Zero Call Taker',
    fullName: 'Australia Triple Zero (000) Call Taker Typing Test',
    shortTag: 'Triple Zero',
    slug: 'australia-triple-zero-call-taker',
    conductedBy: 'Triple Zero Victoria and state emergency services, Australia',
    category: 'international',
    state: 'Australia',
    posts: ["Emergency Communications Officer", "Triple Zero Call Taker", "Police Call Taker"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Australian Triple Zero and police call-taker selection includes a typing test, but each service sets its own figure. Triple Zero Victoria states its Emergency Communications Officers must type at a minimum of 40 words per minute; other published standards include 30 WPM at 95 percent accuracy and 40 WPM at 95 percent. Practice here is 5-minute English copy typing at 40 WPM / 95 percent; listening while typing and CAD data entry are separate. Always verify your exact service.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Service-set: Triple Zero Victoria minimum 40 WPM; other published 30-40 WPM at 95 percent; practice benchmark 40/95',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Triple Zero Calls and Clear Locations, Police, Fire and Ambulance Notes, Accuracy When Every Second Matters (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.triplezero.vic.gov.au',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Each emergency service sets its own typing standard", "Triple Zero Victoria: minimum 40 WPM", "Other published standards: 30-40 WPM at 95 percent accuracy", "Practice benchmark here: 40 WPM English, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed do Triple Zero call takers need?', answer: 'Triple Zero Victoria states a minimum of 40 WPM; other services publish 30 to 40 WPM at 95 percent accuracy. Verify your exact service.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["australia-aps-admin", "australia-court-transcription", "uk-police-call-handler"]
  },

  'pakistan-court-stenographer': {
    id: 'pakistan-court-stenographer',
    name: 'Pakistan Court Stenographer',
    fullName: 'Pakistan District Court Stenographer Typing Test',
    shortTag: 'Court Stenographer',
    slug: 'pakistan-court-stenographer',
    conductedBy: 'District and Sessions Courts, Pakistan',
    category: 'international',
    state: 'Pakistan',
    posts: ["Stenographer (BPS-16)", "Steno-Typist (BPS-14)", "Senior Scale Stenographer"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Pakistan district courts recruit stenographers district by district. Advertisements commonly require shorthand at 80 WPM with English typing at 40 WPM for Stenographer (BPS-16), while senior posts may ask shorthand 100 and typing 40-50 WPM. Practice here trains the typing part at 40 WPM / 95 percent over 5 minutes; shorthand dictation is a separate skill and Urdu typing is planned later. Always verify your exact court advertisement.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Advertisement-set: commonly shorthand 80 WPM + typing 40 WPM; practice benchmark typing 40 WPM at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Judgments, Orders and Court Records, Dictation, Transcription and Deadlines, Case Files and Careful Legal Language (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.sindhhighcourt.gov.pk',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["District courts recruit separately; advertisement is authority", "Stenographer commonly shorthand 80 WPM, typing 40 WPM", "Senior posts may ask shorthand 100, typing 40-50 WPM", "Practice benchmark here: typing 40 WPM English, 95 percent, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What speed does a Pakistan court stenographer need?', answer: 'Advertisements commonly ask shorthand 80 WPM and English typing 40 WPM for BPS-16; senior posts ask more. Verify your exact advertisement.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["pakistan-fpsc", "pakistan-ppsc", "bangladesh-stenographer-computer-operator"]
  },

  'pakistan-data-entry-operator': {
    id: 'pakistan-data-entry-operator',
    name: 'Pakistan Data Entry Operator',
    fullName: 'Pakistan Data Entry Operator Typing Test',
    shortTag: 'Data Entry Operator',
    slug: 'pakistan-data-entry-operator',
    conductedBy: 'Election Commission and federal departments, Pakistan',
    category: 'international',
    state: 'Pakistan',
    posts: ["Data Entry Operator (BS-14)", "Data Entry Operator (PPS-05)"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Pakistan data entry operator advertisements commonly require a minimum typing speed of 40 words per minute, together with a bachelor degree and computer diploma in Election Commission of Pakistan Punjab recruitment, where Urdu typing ability is also asked. Practice here is English typing at 40 WPM / 95 percent over 5 minutes; Urdu typing is planned later. Always verify your exact advertisement.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Advertisement-set: commonly minimum 40 WPM; practice benchmark 40 WPM English at 95 percent accuracy',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Election Records and Digital Registers, Paper Forms to Accurate Databases, Names, CNIC Numbers and Checking (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.ecp.gov.pk',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Advertisement sets speed, qualification and domicile rules", "ECP Punjab DEO: minimum typing 40 WPM, Urdu ability asked", "Federal portal DEO postings also print 40 WPM", "Practice benchmark here: 40 WPM English, 95 percent accuracy, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed does a Pakistan data entry operator need?', answer: 'Advertisements commonly require at least 40 WPM. ECP Punjab also asks Urdu typing ability; verify your exact advertisement.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["pakistan-fpsc", "pakistan-ppsc", "pakistan-court-stenographer"]
  },

  'bangladesh-data-entry-operator': {
    id: 'bangladesh-data-entry-operator',
    name: 'Bangladesh Data Entry Operator',
    fullName: 'Bangladesh Data Entry / Control Operator Typing Test',
    shortTag: 'Data Entry Operator',
    slug: 'bangladesh-data-entry-operator',
    conductedBy: 'Government ministries and departments, Bangladesh',
    category: 'international',
    state: 'Bangladesh',
    posts: ["Data Entry/Control Operator (Grade 16)", "Office Assistant-cum-Computer Typist"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Bangladesh government circulars for Data Entry/Control Operator (Grade 16) commonly require minimum computer typing speed of 20 WPM in Bangla and 20 WPM in English, plus a Standard Aptitude Test. Practice here is English typing at the 20 WPM circular figure with a 95 percent accuracy practice target over 5 minutes; Bangla typing is planned later. Always verify your exact circular.',
    qualifyingEnglishWpm: 20,
    durationMinutes: 5,
    accuracyRequirement: 'Circular-set: commonly Bangla 20 WPM + English 20 WPM; practice benchmark English 20 WPM at 95 percent accuracy target',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Government Registers and Citizen Records, Accurate Entry, Careful Checking, From Paper Forms to Digital Files (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://bpsc.gov.bd',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Circular sets grade, speed and aptitude test rules", "Data Entry/Control Operator: Bangla 20, English 20 WPM", "Standard Aptitude Test also required in many circulars", "Practice benchmark here: English 20 WPM, 95 percent target, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What typing speed does a Bangladesh data entry operator need?', answer: 'Circulars commonly require 20 WPM in Bangla and 20 WPM in English for Grade 16, plus a Standard Aptitude Test.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["bangladesh-bpsc", "bangladesh-stenographer-computer-operator", "pakistan-data-entry-operator"]
  },

  'bangladesh-stenographer-computer-operator': {
    id: 'bangladesh-stenographer-computer-operator',
    name: 'Bangladesh Stenographer',
    fullName: 'Bangladesh Stenographer-cum-Computer Operator Typing Test',
    shortTag: 'Stenographer',
    slug: 'bangladesh-stenographer-computer-operator',
    conductedBy: 'Government ministries and departments, Bangladesh',
    category: 'international',
    state: 'Bangladesh',
    posts: ["Stenographer-cum-Computer Operator (Grade 13)", "Steno-Typist-cum-Computer Operator (Grade 14)"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Bangladesh government circulars commonly require Stenographer-cum-Computer Operator (Grade 13) shorthand of 50 WPM in Bangla and 80 WPM in English with typing of 25 WPM in Bangla and 30 WPM in English; Steno-Typist (Grade 14) shorthand is commonly 45/70 with the same typing speeds. Practice here trains English typing at 30 WPM / 95 percent over 5 minutes; shorthand and Bangla typing are separate and planned later. Always verify your exact circular.',
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: 'Circular-set: typing Bangla 25 + English 30 WPM, shorthand 50/80 (Grade 13); practice benchmark English typing 30/95',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Office Notes, Dictation and Transcription, Ministry Correspondence Without Errors, Shorthand Speed Built on Accuracy (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://bpsc.gov.bd',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Circular sets grade, shorthand and typing speeds", "Grade 13: shorthand Bangla 50 / English 80, typing 25 / 30", "Grade 14 steno-typist: shorthand 45 / 70, typing 25 / 30", "Practice benchmark here: English typing 30 WPM, 95 percent, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What speed does a Bangladesh stenographer need?', answer: 'Grade 13 circulars commonly ask shorthand 50 WPM Bangla and 80 English, with typing 25 Bangla and 30 English.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["bangladesh-bpsc", "bangladesh-data-entry-operator", "pakistan-court-stenographer"]
  },

  'nepal-computer-operator': {
    id: 'nepal-computer-operator',
    name: 'Nepal Computer Operator',
    fullName: 'Nepal Lok Sewa Computer Operator / Data Entry Supervisor Typing Test',
    shortTag: 'Computer Operator',
    slug: 'nepal-computer-operator',
    conductedBy: 'Lok Sewa Aayog, Nepal',
    category: 'international',
    state: 'Nepal',
    posts: ["Computer Operator", "Data Entry Supervisor", "Assistant Computer Operator"],
    typingRequired: true,
    skillTestType: 'English & Devanagari Typing Skill Test (5 Minutes)',
    overview: 'Nepal Lok Sewa Computer Operator and Data Entry Supervisor practical tests use longer texts than Kharidar/Nayab Subba: Devanagari 200 words in 5 minutes and English 225 words in 5 minutes, each worth 5 marks. Full marks need 35 correct WPM in Devanagari and 40 correct WPM in English, scored as correct words per minute. Practice here in Devanagari Unicode and English; verify layout and pattern in your vacancy notice at psc.gov.np.',
    qualifyingHindiWpm: 35,
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Official syllabus: full marks Devanagari 35 correct WPM, English 40 correct WPM; wrong words deducted',
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Computer Systems in Public Offices, Data Entry With Speed and Care, Digital Services for Citizens (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://psc.gov.np',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Devanagari 200 words / 5 minutes, 5 marks", "English 225 words / 5 minutes, 5 marks", "Full marks at 35 correct WPM Devanagari, 40 English", "Correct WPM = (total typed - wrong words) / 5"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What is the Nepal Computer Operator typing pattern?', answer: 'Devanagari 200 words and English 225 words, 5 minutes each, 5 marks each. Full marks need 35 correct WPM Devanagari and 40 English.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["nepal-lok-sewa", "nepal-rastra-bank-typist", "bangladesh-bpsc"]
  },

  'nepal-rastra-bank-typist': {
    id: 'nepal-rastra-bank-typist',
    name: 'Nepal Rastra Bank Typist',
    fullName: 'Nepal Rastra Bank Officer (Typist) Practical Typing Test',
    shortTag: 'NRB Typist',
    slug: 'nepal-rastra-bank-typist',
    conductedBy: 'Nepal Rastra Bank, Nepal',
    category: 'international',
    state: 'Nepal',
    posts: ["Officer (Typist, Designer and Compiler) - Contract"],
    typingRequired: true,
    skillTestType: 'English & Devanagari Typing Skill Test (5 Minutes)',
    overview: 'Nepal Rastra Bank syllabus for Officer (Typist, Designer and Compiler) includes a practical stage with Devanagari typing and English typing of 5 marks each in 5 minutes each. Full marks need more than 35 correct words a minute in Devanagari and more than 40 in English, using correct words per minute equals total typed minus wrong words divided by time. Practice here in Devanagari Unicode and English; verify the current syllabus and vacancy at nrb.org.np.',
    qualifyingHindiWpm: 35,
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Official NRB syllabus: full marks above 35 correct WPM Devanagari, above 40 English; wrong words deducted',
    supportedKeyboards: ['standard', 'remington_gail', 'inscript'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Central Bank Records and Reports, Accurate Typing in a Bank Office, Documents, Design and Compilation (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://www.nrb.org.np',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Practical stage: Devanagari typing 5 marks / 5 minutes", "English typing 5 marks / 5 minutes", "Full marks above 35 correct WPM Devanagari, above 40 English", "Correct WPM = (total typed - wrong words) / time"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What is the Nepal Rastra Bank typist pattern?', answer: 'Devanagari and English typing, 5 marks and 5 minutes each. Full marks need above 35 correct WPM in Devanagari and above 40 in English.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["nepal-lok-sewa", "nepal-computer-operator", "pakistan-fpsc"]
  },

  'philippines-court-stenographer': {
    id: 'philippines-court-stenographer',
    name: 'Philippines Court Stenographer',
    fullName: 'Philippines Court Stenographer Transcription Typing Test',
    shortTag: 'Court Stenographer',
    slug: 'philippines-court-stenographer',
    conductedBy: 'Supreme Court / Office of the Court Administrator, Philippines',
    category: 'international',
    state: 'Philippines',
    posts: ["Court Stenographer", "Stenographer"],
    typingRequired: true,
    skillTestType: 'English Typing Skill Test (5 Minutes)',
    overview: 'Philippines court stenographer work needs two skills: stenography to capture proceedings and typing to transcribe notes. Qualification standards commonly cited are stenography at 80 to 120 WPM and typing at about 40 WPM for transcription; the Civil Service Commission stenographer examination has been reported under review, so eligibility rules must be checked in the current notice. Practice here trains transcription copy typing at 40 WPM / 95 percent over 5 minutes; shorthand dictation is separate. Verify current Supreme Court/OCA and CSC notices.',
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: 'Notice-set: stenography commonly 80-120 WPM, transcription typing about 40 WPM; practice benchmark typing 40/95',
    supportedKeyboards: ['standard'],
    scoringMethod: 'Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice benchmark; verify exact notice rules',
    passageType: 'Court Hearings and Faithful Transcripts, Testimony, Orders and Deadlines, Accuracy in Every Word of Record (original practice passages)',
    freeOrPro: 'free',
    officialSource: 'https://sc.judiciary.gov.ph',
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Court work: capture proceedings, then transcribe notes", "Stenography commonly 80-120 WPM, typing about 40 WPM", "CSC stenographer exam reported under review; check eligibility", "Practice benchmark here: transcription typing 40 WPM, 95 percent, 5 minutes"],
    instructions: [
      'Read your exact notice first: speed, duration and correction rules come from that document.',
      'Accuracy before speed: wrong words reduce net speed, so clean typing scores more.',
      'Practise full 5-minute passages with names, dates, numbers and punctuation.',
      'Train shorthand, dictation, audio or native-language parts separately where your post requires them.'
    ],
    faqs: [
      { question: 'What speed does a Philippines court stenographer need?', answer: 'Standards commonly cited are stenography 80 to 120 WPM with transcription typing about 40 WPM. Check the current court and CSC notice.' },
      { question: 'Is TypingWallah affiliated with the conducting body?', answer: 'No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice.' }
    ],
    relatedExams: ["philippines-govt-clerk", "philippines-bpo", "pakistan-court-stenographer"]
  },
  "sri-lanka-court-stenographer": {
    id: "sri-lanka-court-stenographer",
    name: "Sri Lanka Court Stenographer",
    fullName: "Sri Lanka Court Stenographer Typing Test",
    shortTag: "Court Stenographer",
    slug: "sri-lanka-court-stenographer",
    conductedBy: "Judicial Service Commission, Sri Lanka",
    category: "international",
    state: "Sri Lanka",
    posts: ["Court Stenographer Grade III", "Court Management Assistant"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 25 WPM (5-Minute Practice Format)",
    overview: "The Judicial Service Commission gazette of 2 May 2025 sets shorthand dictation at 70 WPM for five minutes, transcription of that dictation, and a typing test of a 500-word passage at 25 WPM in Sinhala and Tamil. Practice here trains the typing part at 25 WPM with English passages; Sinhala (Wijesekara) and Tamil script practice is planned later, and shorthand is a separate skill. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 25,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 25 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Court Records and Faithful Transcripts, Dictation Discipline in the Courtroom, Case Files, Dates and Orders (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://nearjobs.lk",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 25 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Sri Lanka Court Stenographer need?", "answer": "The Judicial Service Commission gazette of 2 May 2025 sets shorthand dictation at 70 WPM for five minutes, transcription of that dictation, and a typing test of a 500-word passage at 25 WPM in Sinhala and Tamil. Practice here trains the typing part at 25 WPM with English passages; Sinhala (Wijesekara) and Tamil script practice is planned later, and shorthand is a separate skill."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["sri-lanka-stenographer", "pakistan-court-stenographer", "philippines-court-stenographer"]
  },
  "sri-lanka-management-assistant": {
    id: "sri-lanka-management-assistant",
    name: "Sri Lanka Management Assistant",
    fullName: "Sri Lanka Management Assistant Typing Test",
    shortTag: "Management Assistant",
    slug: "sri-lanka-management-assistant",
    conductedBy: "Airport and Aviation Services (Sri Lanka) and public institutions",
    category: "international",
    state: "Sri Lanka",
    posts: ["Management Assistant Grade II", "Management Assistant"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 30 WPM (5-Minute Practice Format)",
    overview: "A December 2026 Airport and Aviation Services advertisement asked Management Assistant candidates for 30 WPM English typing and 25 WPM Sinhala typing. There is no single national figure for every institution; each advert sets its own bar. Practice here is English copy typing at 30 WPM; Sinhala script practice is planned later. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 30 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Airport Office Records and Schedules, Letters, Files and Passenger Services, Accuracy in Daily Administration (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.ceylongazette.lk",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 30 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Sri Lanka Management Assistant need?", "answer": "A December 2026 Airport and Aviation Services advertisement asked Management Assistant candidates for 30 WPM English typing and 25 WPM Sinhala typing. There is no single national figure for every institution; each advert sets its own bar. Practice here is English copy typing at 30 WPM; Sinhala script practice is planned later."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["sri-lanka-stenographer", "sri-lanka-court-stenographer", "malaysia-spa-pembantu-tadbir"]
  },
  "malaysia-data-entry-clerk": {
    id: "malaysia-data-entry-clerk",
    name: "Malaysia Data Entry Clerk",
    fullName: "Malaysia Data Entry Clerk Typing Test",
    shortTag: "Data Entry Clerk",
    slug: "malaysia-data-entry-clerk",
    conductedBy: "Private employers and data-capture firms, Malaysia",
    category: "international",
    state: "Malaysia",
    posts: ["Data Entry Clerk", "Kerani Masuk Data", "Data Capture Clerk"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Private data-capture employers in Kuala Lumpur advertise data entry clerks at 50 to 60 WPM; this is advert-set, not a national standard, and SPA recruitment sets no typing speed to apply. Practice here is English data-entry copy typing at 50 WPM with names, numbers and reference codes. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Data Capture with Names and Numbers, Reference Codes and Daily Targets, Checking Records Before Saving (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://my.jooble.org",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Malaysia Data Entry Clerk need?", "answer": "Private data-capture employers in Kuala Lumpur advertise data entry clerks at 50 to 60 WPM; this is advert-set, not a national standard, and SPA recruitment sets no typing speed to apply. Practice here is English data-entry copy typing at 50 WPM with names, numbers and reference codes."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["malaysia-spa-pembantu-tadbir", "indonesia-data-entry-specialist", "singapore-banking-customer-ops"]
  },
  "uae-arabic-legal-typist": {
    id: "uae-arabic-legal-typist",
    name: "UAE Arabic Legal Typist",
    fullName: "UAE Arabic Legal Typist Typing Test",
    shortTag: "Arabic Legal Typist",
    slug: "uae-arabic-legal-typist",
    conductedBy: "Typing centres, law firms and government service centres, UAE",
    category: "international",
    state: "UAE",
    posts: ["Arabic Legal Typist", "General Typist", "Legal Typist"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 60 WPM (5-Minute Practice Format)",
    overview: "Dubai typing-centre adverts for Arabic legal typists ask 60 to 70 WPM with Arabic and English both mandatory, preparing court and government documents such as memoranda, powers of attorney and affidavits for Tasheel, Amer and GDRFA services. This is advert-set, not a national standard. Practice here is English legal copy typing at 60 WPM; Arabic RTL practice is planned later. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 60,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 60 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Legal Documents and Court Papers, Powers of Attorney and Affidavits, Names, Dates and Official References (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://uaejobstoday.staffkhoje.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 60 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does UAE Arabic Legal Typist need?", "answer": "Dubai typing-centre adverts for Arabic legal typists ask 60 to 70 WPM with Arabic and English both mandatory, preparing court and government documents such as memoranda, powers of attorney and affidavits for Tasheel, Amer and GDRFA services. This is advert-set, not a national standard. Practice here is English legal copy typing at 60 WPM; Arabic RTL practice is planned later."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["uae-admin-document-controller", "saudi-bilingual-secretary-document-controller", "egypt-bilingual-secretary-executive-assistant"]
  },
  "uae-medical-transcriptionist": {
    id: "uae-medical-transcriptionist",
    name: "UAE Medical Transcriptionist",
    fullName: "UAE Medical Transcriptionist Typing Test",
    shortTag: "Medical Transcriptionist",
    slug: "uae-medical-transcriptionist",
    conductedBy: "Hospitals and healthcare groups, UAE",
    category: "international",
    state: "UAE",
    posts: ["Medical Transcriptionist", "Medical Typist"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 60 WPM (5-Minute Practice Format)",
    overview: "Dubai hospital adverts ask medical transcriptionists for about 50 to 65 WPM, with one healthcare advert setting a minimum of 65 WPM and others 50 to 60 WPM with audio typing. This is employer-set, not a national standard. Practice here is English medical copy typing at 60 WPM; dictation listening is separate. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 60,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 60 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Medical Reports and Patient Records, Clinical Terms Typed Accurately, Discharge Summaries and Appointments (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.bridgewayfirmsolutions.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 60 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does UAE Medical Transcriptionist need?", "answer": "Dubai hospital adverts ask medical transcriptionists for about 50 to 65 WPM, with one healthcare advert setting a minimum of 65 WPM and others 50 to 60 WPM with audio typing. This is employer-set, not a national standard. Practice here is English medical copy typing at 60 WPM; dictation listening is separate."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["uae-admin-document-controller", "uk-nhs-medical-secretary", "canada-medical-transcriptionist"]
  },
  "singapore-transcript-editor": {
    id: "singapore-transcript-editor",
    name: "Singapore Transcript Editor",
    fullName: "Singapore Transcript Editor Typing Test",
    shortTag: "Transcript Editor",
    slug: "singapore-transcript-editor",
    conductedBy: "Court reporting and transcription firms, Singapore",
    category: "international",
    state: "Singapore",
    posts: ["Speech Recognition Transcript Editor", "Transcript Editor", "Court Transcription Editor"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "A MyCareersFuture listing for a speech recognition transcript editor in Singapore asks copy typing of at least 50 WPM and audio typing of at least 25 WPM, working to a 99 percent accuracy target per assignment. Practice here trains the copy-typing part at 50 WPM; audio editing against recordings is separate. Stenotype court reporting at 180 WPM is a different machine skill and is not claimed here. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 99 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 99 percent accuracy practice target; verify exact notice rules",
    passageType: "Court Transcripts Word for Word, Editing Speech into Clean Records, Names, Exhibits and Hearing Dates (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.mycareersfuture.gov.sg",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 99 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Singapore Transcript Editor need?", "answer": "A MyCareersFuture listing for a speech recognition transcript editor in Singapore asks copy typing of at least 50 WPM and audio typing of at least 25 WPM, working to a 99 percent accuracy target per assignment. Practice here trains the copy-typing part at 50 WPM; audio editing against recordings is separate. Stenotype court reporting at 180 WPM is a different machine skill and is not claimed here."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["singapore-public-service-admin", "singapore-banking-customer-ops", "australia-court-transcription"]
  },
  "ireland-garda-control-room": {
    id: "ireland-garda-control-room",
    name: "Ireland Garda Control Room Operative",
    fullName: "Ireland Garda Control Room Operative Typing Test",
    shortTag: "Garda Control Room",
    slug: "ireland-garda-control-room",
    conductedBy: "An Garda Siochana Regional Control Centres, Ireland",
    category: "international",
    state: "Ireland",
    posts: ["Garda Control Room Operative", "999/112 Call Taker"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "The publicjobs competition for Garda Control Room Operatives sets a minimum typing speed of 40 WPM as an entry requirement, with a stage-two audio typing test whose pass mark is not published. Practice here is English copy typing at 40 WPM with Irish place names, addresses and incident details; listening-and-typing is trained separately. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Emergency Calls and Accurate Addresses, Control Room Notes Under Pressure, Place Names, Numbers and Locations (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.publicjobs.ie",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Ireland Garda Control Room Operative need?", "answer": "The publicjobs competition for Garda Control Room Operatives sets a minimum typing speed of 40 WPM as an entry requirement, with a stage-two audio typing test whose pass mark is not published. Practice here is English copy typing at 40 WPM with Irish place names, addresses and incident details; listening-and-typing is trained separately."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["ireland-public-service-clerical", "uk-police-call-handler", "usa-911-dispatcher"]
  },
  "ireland-dictaphone-typist": {
    id: "ireland-dictaphone-typist",
    name: "Ireland Dictaphone Typist",
    fullName: "Ireland Dictaphone Typist Typing Test",
    shortTag: "Dictaphone Typist",
    slug: "ireland-dictaphone-typist",
    conductedBy: "Legal, accountancy and professional firms, Ireland",
    category: "international",
    state: "Ireland",
    posts: ["Dictaphone Typist", "Audio Typist"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Dublin professional-firm adverts for dictaphone typists ask for fast, accurate typing over 50 WPM for legal and forensic accountancy reports. This is advert-set, not a national standard. Practice here is English copy typing at 50 WPM; dictation listening is separate. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Professional Reports Typed Accurately, Dictation Discipline and Deadlines, Clients, Figures and Confidential Files (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.jobs.ie",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Ireland Dictaphone Typist need?", "answer": "Dublin professional-firm adverts for dictaphone typists ask for fast, accurate typing over 50 WPM for legal and forensic accountancy reports. This is advert-set, not a national standard. Practice here is English copy typing at 50 WPM; dictation listening is separate."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["ireland-hse-medical-legal-secretary", "uk-legal-secretary", "ireland-public-service-clerical"]
  },
  "new-zealand-court-reporter": {
    id: "new-zealand-court-reporter",
    name: "New Zealand Court Reporter",
    fullName: "New Zealand Court Reporter Typing Test",
    shortTag: "Court Reporter",
    slug: "new-zealand-court-reporter",
    conductedBy: "Ministry of Justice, National Transcription Service, New Zealand",
    category: "international",
    state: "New Zealand",
    posts: ["Court Reporter", "Court Transcriber"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 70 WPM (5-Minute Practice Format)",
    overview: "Ministry of Justice adverts for court reporters ask for accurate audio typing at a base of 70 WPM or more, with speed expected to grow through training, transcribing court proceedings including te reo Maori names and terms. Practice here is English copy typing at 70 WPM as the speed foundation; audio transcription is separate and this score is not a certificate. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 70,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 70 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Court Proceedings Word for Word, Transcripts, Names and Exhibits, Accuracy in the Official Record (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.justice.govt.nz",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 70 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does New Zealand Court Reporter need?", "answer": "Ministry of Justice adverts for court reporters ask for accurate audio typing at a base of 70 WPM or more, with speed expected to grow through training, transcribing court proceedings including te reo Maori names and terms. Practice here is English copy typing at 70 WPM as the speed foundation; audio transcription is separate and this score is not a certificate."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["new-zealand-health-medical-secretary", "australia-court-transcription", "singapore-transcript-editor"]
  },
  "new-zealand-fenz-dispatcher": {
    id: "new-zealand-fenz-dispatcher",
    name: "New Zealand FENZ Dispatcher",
    fullName: "New Zealand FENZ Dispatcher Typing Test",
    shortTag: "FENZ Dispatcher",
    slug: "new-zealand-fenz-dispatcher",
    conductedBy: "Fire and Emergency New Zealand Communications Centres",
    category: "international",
    state: "New Zealand",
    posts: ["FENZ Dispatcher", "Communications Centre Dispatcher"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 45 WPM (5-Minute Practice Format)",
    overview: "Fire and Emergency New Zealand dispatcher adverts ask for accurate touch typing while listening, with a 45 WPM minimum, taking 111 fire calls and entering locations and incident details. Practice here is English copy typing at 45 WPM with place names and numbers; listening while typing is trained separately. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 45,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 45 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Emergency Calls and Clear Locations, Listening, Typing and Staying Calm, Addresses, Numbers and Incident Notes (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.fireandemergency.nz",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 45 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does New Zealand FENZ Dispatcher need?", "answer": "Fire and Emergency New Zealand dispatcher adverts ask for accurate touch typing while listening, with a 45 WPM minimum, taking 111 fire calls and entering locations and incident details. Practice here is English copy typing at 45 WPM with place names and numbers; listening while typing is trained separately."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["new-zealand-public-service-admin", "ireland-garda-control-room", "australia-triple-zero-call-taker"]
  },
  "south-africa-data-capturer": {
    id: "south-africa-data-capturer",
    name: "South Africa Data Capturer",
    fullName: "South Africa Data Capturer Typing Test",
    shortTag: "Data Capturer",
    slug: "south-africa-data-capturer",
    conductedBy: "Government departments and private employers, South Africa",
    category: "international",
    state: "South Africa",
    posts: ["Data Capturer", "Data Capture Clerk"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 45 WPM (5-Minute Practice Format)",
    overview: "South African data capturer adverts ask for 45 WPM at 97 percent accuracy with proof of a typing test, while government data capturer posts ask for typing skills without always printing a figure. There is no published DPSA national typing standard. Practice here is English data-capture typing at 45 WPM with names, identity numbers and amounts. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 45,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 45 WPM; practice target 97 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 97 percent accuracy practice target; verify exact notice rules",
    passageType: "Data Capture with Proof of Accuracy, Identity Numbers and Amounts, Checking Records Before Saving (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.dpsa.gov.za",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 45 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 97 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does South Africa Data Capturer need?", "answer": "South African data capturer adverts ask for 45 WPM at 97 percent accuracy with proof of a typing test, while government data capturer posts ask for typing skills without always printing a figure. There is no published DPSA national typing standard. Practice here is English data-capture typing at 45 WPM with names, identity numbers and amounts."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["south-africa-dpsa-admin", "south-africa-ocj-court-typist", "malaysia-data-entry-clerk"]
  },
  "south-africa-litigation-secretary": {
    id: "south-africa-litigation-secretary",
    name: "South Africa Litigation Secretary",
    fullName: "South Africa Litigation Secretary Typing Test",
    shortTag: "Litigation Secretary",
    slug: "south-africa-litigation-secretary",
    conductedBy: "Law firms, South Africa",
    category: "international",
    state: "South Africa",
    posts: ["Litigation Secretary", "Legal Secretary"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 60 WPM (5-Minute Practice Format)",
    overview: "Cape Town law-firm adverts for litigation secretaries ask for dictaphone typing above 60 WPM with litigation experience, preparing court documents and e-filing on CaseLines and Court Online. This is advert-set, not a national standard. Practice here is English legal copy typing at 60 WPM; dictation is separate. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 60,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 60 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Litigation Files and Court Dates, Dictaphone Discipline and Deadlines, Clients, Case Numbers and Orders (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.jobmail.co.za",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 60 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does South Africa Litigation Secretary need?", "answer": "Cape Town law-firm adverts for litigation secretaries ask for dictaphone typing above 60 WPM with litigation experience, preparing court documents and e-filing on CaseLines and Court Online. This is advert-set, not a national standard. Practice here is English legal copy typing at 60 WPM; dictation is separate."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["south-africa-ocj-court-typist", "uk-legal-secretary", "ghana-court-recorder"]
  },
  "egypt-bpo-customer-support": {
    id: "egypt-bpo-customer-support",
    name: "Egypt BPO Customer Support",
    fullName: "Egypt BPO Customer Support Typing Test",
    shortTag: "BPO Customer Support",
    slug: "egypt-bpo-customer-support",
    conductedBy: "BPO and customer support employers, Cairo, Egypt",
    category: "international",
    state: "Egypt",
    posts: ["Customer Support Agent", "Call Centre Agent", "BPO Agent"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 35 WPM (5-Minute Practice Format)",
    overview: "Cairo BPO adverts for English customer support agents ask for typing speeds from 30 to 40 WPM, with major employers listing 30, 35 and 40 WPM minimums for CRM typing while talking to customers. This is employer-set, not a national standard. Practice here is English copy typing at 35 WPM with customer names, account numbers and case notes. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 35,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 35 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Customer Notes While Talking, Account Numbers and Case Details, Calm, Clear and Accurate Records (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.linkedin.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 35 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Egypt BPO Customer Support need?", "answer": "Cairo BPO adverts for English customer support agents ask for typing speeds from 30 to 40 WPM, with major employers listing 30, 35 and 40 WPM minimums for CRM typing while talking to customers. This is employer-set, not a national standard. Practice here is English copy typing at 35 WPM with customer names, account numbers and case notes."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["egypt-admin-data-entry", "philippines-bpo", "egypt-bilingual-secretary-executive-assistant"]
  },
  "germany-kriminalpolizei-schreibdienst": {
    id: "germany-kriminalpolizei-schreibdienst",
    name: "Germany Kriminalpolizei Schreibdienst",
    fullName: "Germany Kriminalpolizei Schreibdienst Typing Test",
    shortTag: "Kriminalpolizei Schreibdienst",
    slug: "germany-kriminalpolizei-schreibdienst",
    conductedBy: "Bayerische Polizei and police authorities, Germany",
    category: "international",
    state: "Germany",
    posts: ["Buro- und Schreibdienst Kriminalpolizei", "Schreibkraft Polizei"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "Eine Ausschreibung der Bayerischen Polizei fur den Buro- und Schreibdienst der Kriminalpolizei verlangt im Auswahlverfahren 2.000 Anschlage in zehn Minuten, also 200 Anschlage pro Minute, fur die Ubertragung von Diktaten und Videoaufzeichnungen von Vernehmungen. Uben Sie hier deutsches Abschreiben mit 200 Anschlagen pro Minute auf der QWERTZ-Tastatur; das Mithoren ist eine eigene Fertigkeit. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Vernehmungen genau ubertragen, Aktenzeichen, Namen und Daten, Ruhe und Genauigkeit im Schreibdienst (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.arbeitsagentur.de",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Germany Kriminalpolizei Schreibdienst need?", "answer": "Eine Ausschreibung der Bayerischen Polizei fur den Buro- und Schreibdienst der Kriminalpolizei verlangt im Auswahlverfahren 2.000 Anschlage in zehn Minuten, also 200 Anschlage pro Minute, fur die Ubertragung von Diktaten und Videoaufzeichnungen von Vernehmungen. Uben Sie hier deutsches Abschreiben mit 200 Anschlagen pro Minute auf der QWERTZ-Tastatur; das Mithoren ist eine eigene Fertigkeit."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["germany-justiz-schreibkraft", "germany-ihk-tastschreiben", "france-greffier-secretariat"]
  },
  "germany-medizinischer-schreibdienst": {
    id: "germany-medizinischer-schreibdienst",
    name: "Germany Medizinischer Schreibdienst",
    fullName: "Germany Medizinischer Schreibdienst Typing Test",
    shortTag: "Medizinischer Schreibdienst",
    slug: "germany-medizinischer-schreibdienst",
    conductedBy: "Kliniken und medizinische Schreibdienste, Germany",
    category: "international",
    state: "Germany",
    posts: ["Medizinischer Schreibdienst", "Schreibkraft Arztbrief"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 30 WPM (5-Minute Practice Format)",
    overview: "Ausschreibungen medizinischer Schreibdienste verlangen mindestens 150 Anschlage pro Minute, andere Kliniken fordern 250 Anschlage pro Minute fur Arztbriefe und Befunde; ein einheitlicher nationaler Wert besteht nicht. Uben Sie hier deutsches Abschreiben medizinischer Texte mit 150 Anschlagen pro Minute als Einstiegsziel auf der QWERTZ-Tastatur. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 30 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Arztbriefe und Befunde genau schreiben, Patientendaten und Termine, Medizinische Begriffe ohne Fehler (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.arbeitsagentur.de",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 30 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Germany Medizinischer Schreibdienst need?", "answer": "Ausschreibungen medizinischer Schreibdienste verlangen mindestens 150 Anschlage pro Minute, andere Kliniken fordern 250 Anschlage pro Minute fur Arztbriefe und Befunde; ein einheitlicher nationaler Wert besteht nicht. Uben Sie hier deutsches Abschreiben medizinischer Texte mit 150 Anschlagen pro Minute als Einstiegsziel auf der QWERTZ-Tastatur."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["germany-ihk-tastschreiben", "france-secretaire-medical", "ireland-hse-medical-legal-secretary"]
  },
  "france-secretaire-medical": {
    id: "france-secretaire-medical",
    name: "France Secrétaire Médical",
    fullName: "France Secrétaire Médical Typing Test",
    shortTag: "Secrétaire Médical",
    slug: "france-secretaire-medical",
    conductedBy: "Hopitaux et cabinets medicaux, France",
    category: "international",
    state: "France",
    posts: ["Secrétaire médical(e)", "Secrétaire médicale"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "Les offres France Travail et hospitalieres pour secretaire medical demandent une frappe de 40 mots par minute, et certaines offres hospitalieres fixent un minimum de 50 mots par minute pour les comptes rendus et courriers medicaux. Il n existe pas de norme nationale unique. Entrainez-vous ici en francais sur clavier AZERTY a 40 mots par minute. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Comptes rendus médicaux exacts, Patients, rendez-vous et dossiers, Termes médicaux sans faute (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://candidat.francetravail.fr",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does France Secrétaire Médical need?", "answer": "Les offres France Travail et hospitalieres pour secretaire medical demandent une frappe de 40 mots par minute, et certaines offres hospitalieres fixent un minimum de 50 mots par minute pour les comptes rendus et courriers medicaux. Il n existe pas de norme nationale unique. Entrainez-vous ici en francais sur clavier AZERTY a 40 mots par minute."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["france-greffier-secretariat", "germany-medizinischer-schreibdienst", "ireland-hse-medical-legal-secretary"]
  },
  "france-stenotypiste-transcription": {
    id: "france-stenotypiste-transcription",
    name: "France Sténotypiste Transcription",
    fullName: "France Sténotypiste Transcription Typing Test",
    shortTag: "Sténotypiste",
    slug: "france-stenotypiste-transcription",
    conductedBy: "Conferences et sous-titrage en direct, France",
    category: "international",
    state: "France",
    posts: ["Sténotypiste de conférences", "Transcripteur de conférences"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 42 WPM (5-Minute Practice Format)",
    overview: "La certification RNCP39095 de stenotypiste de conferences exige une transcription au clavier d au moins 42 mots par minute; la capture stenotypique a plus de 200 mots par minute sur clavier Grandjean est une competence distincte et n est pas revendiquee ici. Entrainez-vous ici a la transcription francaise au clavier AZERTY a 42 mots par minute. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 42,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 42 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Comptes rendus de conférence fidèles, Sous-titrage et précision en direct, Noms, chiffres et interventions (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.francecompetences.fr",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 42 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does France Sténotypiste Transcription need?", "answer": "La certification RNCP39095 de stenotypiste de conferences exige une transcription au clavier d au moins 42 mots par minute; la capture stenotypique a plus de 200 mots par minute sur clavier Grandjean est une competence distincte et n est pas revendiquee ici. Entrainez-vous ici a la transcription francaise au clavier AZERTY a 42 mots par minute."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["france-greffier-secretariat", "france-secretaire-medical", "italy-stenodattilografo"]
  },
  "italy-stenodattilografo": {
    id: "italy-stenodattilografo",
    name: "Italy Stenodattilografo",
    fullName: "Italy Stenodattilografo Typing Test",
    shortTag: "Stenodattilografo",
    slug: "italy-stenodattilografo",
    conductedBy: "Autorita e amministrazioni pubbliche, Italy",
    category: "international",
    state: "Italy",
    posts: ["Stenodattilografo", "Stenografo dattilografo"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Un concorso ufficiale pubblicato in Gazzetta Ufficiale nel 2002 per stenodattilografo richiedeva dettatura dattilografica di almeno 250 battute al minuto per cinque minuti, con stenografia separata di almeno 65 parole al minuto. E un riferimento storico ufficiale, non una soglia nazionale attuale: verificate sempre il bando vigente. Allenatevi qui in italiano a 250 battute al minuto. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Resoconti e verbali fedeli, Dettatura, nomi e numeri, Precisione in ogni riga (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.gazzettaufficiale.it",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Italy Stenodattilografo need?", "answer": "Un concorso ufficiale pubblicato in Gazzetta Ufficiale nel 2002 per stenodattilografo richiedeva dettatura dattilografica di almeno 250 battute al minuto per cinque minuti, con stenografia separata di almeno 65 parole al minuto. E un riferimento storico ufficiale, non una soglia nazionale attuale: verificate sempre il bando vigente. Allenatevi qui in italiano a 250 battute al minuto."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["italy-assemblea-segreteria", "italy-concorso-amministrativo", "france-stenotypiste-transcription"]
  },
  "spain-administrativo-servicios-generales": {
    id: "spain-administrativo-servicios-generales",
    name: "Spain Administrativo Servicios Generales",
    fullName: "Spain Administrativo Servicios Generales Typing Test",
    shortTag: "Administrativo C1",
    slug: "spain-administrativo-servicios-generales",
    conductedBy: "Ayuntamientos y administraciones locales, Spain",
    category: "international",
    state: "Spain",
    posts: ["Administrativo/a de Servicios Generales C1", "Administrativo local"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 54 WPM (5-Minute Practice Format)",
    overview: "Las bases del Ayuntamiento de Astillero para Administrativo de Servicios Generales C1 fijan una prueba de copia de diez minutos a 270 pulsaciones por minuto, con 270 pulsaciones sin faltas como nota de aprobado, repetida en las bases de 2025 y enero de 2026. Cada administracion local fija sus bases; verificad siempre la convocatoria exacta. Practicad aqui en espanol a 270 pulsaciones por minuto. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 54,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 54 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Textos administrativos municipales, Expedientes, plazos y registros, Precision en cada pulsacion (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://boc.cantabria.es",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 54 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Spain Administrativo Servicios Generales need?", "answer": "Las bases del Ayuntamiento de Astillero para Administrativo de Servicios Generales C1 fijan una prueba de copia de diez minutos a 270 pulsaciones por minuto, con 270 pulsaciones sin faltas como nota de aprobado, repetida en las bases de 2025 y enero de 2026. Cada administracion local fija sus bases; verificad siempre la convocatoria exacta. Practicad aqui en espanol a 270 pulsaciones por minuto."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["spain-cortes-generales", "spain-auxiliar-administrativo", "italy-concorso-amministrativo"]
  },
  "brazil-oficial-promotoria-mpsp": {
    id: "brazil-oficial-promotoria-mpsp",
    name: "Brazil Oficial de Promotoria MP-SP",
    fullName: "Brazil Oficial de Promotoria MP-SP Typing Test",
    shortTag: "Oficial de Promotoria",
    slug: "brazil-oficial-promotoria-mpsp",
    conductedBy: "Ministerio Publico do Estado de Sao Paulo, Brazil",
    category: "international",
    state: "Brazil",
    posts: ["Oficial de Promotoria I", "Oficial de Promotoria MP-SP"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 33 WPM (5-Minute Practice Format)",
    overview: "O formato do edital de 2022 do MP-SP para Oficial de Promotoria I incluia prova de digitacao de cerca de 1.800 caracteres em onze minutos, ritmo de conclusao de aproximadamente 164 caracteres por minuto, com desconto por erro e sem velocidade minima fixada no edital; novo edital estava pendente. Verifique sempre o edital vigente. Treine aqui em portugues no teclado ABNT2 nesse ritmo. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 33,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 33 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Textos juridicos com precisao, Processos, prazos e registros, Acentuacao correta em cada linha (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.mpsp.mp.br",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 33 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Brazil Oficial de Promotoria MP-SP need?", "answer": "O formato do edital de 2022 do MP-SP para Oficial de Promotoria I incluia prova de digitacao de cerca de 1.800 caracteres em onze minutos, ritmo de conclusao de aproximadamente 164 caracteres por minuto, com desconto por erro e sem velocidade minima fixada no edital; novo edital estava pendente. Verifique sempre o edital vigente. Treine aqui em portugues no teclado ABNT2 nesse ritmo."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["brazil-escrivao-policia-civil", "brazil-concurso-administrativo", "spain-administrativo-servicios-generales"]
  },
  "japan-chat-operator": {
    id: "japan-chat-operator",
    name: "Japan Chat Operator (チャットオペレーター)",
    fullName: "Japan Chat Operator (チャットオペレーター) Typing Test",
    shortTag: "Chat Operator",
    slug: "japan-chat-operator",
    conductedBy: "Customer support employers, Japan",
    category: "international",
    state: "Japan",
    posts: ["Chat operator", "チャットオペレーター"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 20 WPM (5-Minute Practice Format)",
    overview: "Japanese chat operator adverts ask for touch typing of about 100 Japanese characters a minute, checked at interview, answering customer chats quickly and politely. This is advert-set, not a national certification. Practice here uses original Japanese spaced-phrase passages at about 100 characters a minute; confirm each IME conversion with Enter. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 20,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 20 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "お客様 対応 と 正確な 文章, チャット の 速度 と 丁寧さ, 名前 と 番号 の 確認 (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://next.rikunabi.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 20 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Japan Chat Operator (チャットオペレーター) need?", "answer": "Japanese chat operator adverts ask for touch typing of about 100 Japanese characters a minute, checked at interview, answering customer chats quickly and politely. This is advert-set, not a national certification. Practice here uses original Japanese spaced-phrase passages at about 100 characters a minute; confirm each IME conversion with Enter."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["japan-bunsho-nyuryoku-speed", "japan-nihongo-wapro-kentei", "korea-data-entry-clerk"]
  },
  "korea-data-entry-clerk": {
    id: "korea-data-entry-clerk",
    name: "Korea Data Entry Clerk (전산자료입력원)",
    fullName: "Korea Data Entry Clerk (전산자료입력원) Typing Test",
    shortTag: "Data Entry Clerk",
    slug: "korea-data-entry-clerk",
    conductedBy: "Employers and public job portals, Korea",
    category: "international",
    state: "Korea",
    posts: ["전산자료입력원", "Data entry clerk"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 20 WPM (5-Minute Practice Format)",
    overview: "Korean data entry clerk adverts list Hangul and English typing of 200 keystrokes a minute or more as a preferred condition, not a mandatory national standard. Practice here uses original Korean passages at the 200 keystrokes a minute level with the Dubeolsik keyboard; verify your exact advert. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 20,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 20 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "자료 입력과 정확한 기록, 이름과 번호의 확인, 빠르고 바른 문서 작업 (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://jobadmin.eseoul.go.kr",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 20 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Korea Data Entry Clerk (전산자료입력원) need?", "answer": "Korean data entry clerk adverts list Hangul and English typing of 200 keystrokes a minute or more as a preferred condition, not a mandatory national standard. Practice here uses original Korean passages at the 200 keystrokes a minute level with the Dubeolsik keyboard; verify your exact advert."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["korea-itq-hangul", "korea-word-processor", "japan-chat-operator"]
  },
  "indonesia-data-entry-specialist": {
    id: "indonesia-data-entry-specialist",
    name: "Indonesia Data Entry Specialist",
    fullName: "Indonesia Data Entry Specialist Typing Test",
    shortTag: "Data Entry Specialist",
    slug: "indonesia-data-entry-specialist",
    conductedBy: "Private employers, Indonesia",
    category: "international",
    state: "Indonesia",
    posts: ["Data Entry Specialist", "Staf Data Entry"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Iklan lowongan data entry specialist di Indonesia meminta kecepatan mengetik 50 kata per menit dengan ketepatan 90 persen; ini ketetapan iklan, bukan standar nasional CPNS. Berlatihlah di sini dalam Bahasa Indonesia pada 50 kata per menit dengan nama, nomor, dan kode referensi. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 90 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 90 percent accuracy practice target; verify exact notice rules",
    passageType: "Entri Data Nama dan Nomor, Kode Referensi dan Target Harian, Memeriksa Catatan Sebelum Menyimpan (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://id.joblum.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 90 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Indonesia Data Entry Specialist need?", "answer": "Iklan lowongan data entry specialist di Indonesia meminta kecepatan mengetik 50 kata per menit dengan ketepatan 90 persen; ini ketetapan iklan, bukan standar nasional CPNS. Berlatihlah di sini dalam Bahasa Indonesia pada 50 kata per menit dengan nama, nomor, dan kode referensi."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["indonesia-cpns-admin", "malaysia-data-entry-clerk", "indonesia-billing-customer-service"]
  },
  "indonesia-billing-customer-service": {
    id: "indonesia-billing-customer-service",
    name: "Indonesia Billing Customer Service",
    fullName: "Indonesia Billing Customer Service Typing Test",
    shortTag: "Billing CS",
    slug: "indonesia-billing-customer-service",
    conductedBy: "Private employers, Indonesia",
    category: "international",
    state: "Indonesia",
    posts: ["Billing and Customer Service", "Customer Service"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "Iklan lowongan billing dan customer service di Yogyakarta meminta kecepatan mengetik minimal 40 kata per menit untuk mencatat keluhan pelanggan dan data tagihan; ini ketetapan iklan, bukan standar nasional. Berlatihlah di sini dalam Bahasa Indonesia pada 40 kata per menit. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Catatan Pelanggan yang Jelas, Tagihan, Nomor, dan Keluhan, Tenang, Cepat, dan Tepat (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://glints.com",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Indonesia Billing Customer Service need?", "answer": "Iklan lowongan billing dan customer service di Yogyakarta meminta kecepatan mengetik minimal 40 kata per menit untuk mencatat keluhan pelanggan dan data tagihan; ini ketetapan iklan, bukan standar nasional. Berlatihlah di sini dalam Bahasa Indonesia pada 40 kata per menit."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["indonesia-cpns-admin", "indonesia-data-entry-specialist", "egypt-bpo-customer-support"]
  },
  "vietnam-data-entry-operator": {
    id: "vietnam-data-entry-operator",
    name: "Vietnam Data Entry Operator",
    fullName: "Vietnam Data Entry Operator Typing Test",
    shortTag: "Data Entry Operator",
    slug: "vietnam-data-entry-operator",
    conductedBy: "BPO digitisation employers, Vietnam",
    category: "international",
    state: "Vietnam",
    posts: ["Data Entry Operator", "Nhan vien nhap lieu"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 28 WPM (5-Minute Practice Format)",
    overview: "A DIGI-TEXX Vietnam data entry advert asks for English typing above 28 words a minute with an entry typing test, entering handwritten documents with English names, dates of birth and addresses. This speed is for English typing, advert-set, not a national standard. Practice here is English data-entry typing at 28 WPM. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 28,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 28 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "English Names and Dates Entered Exactly, Addresses and Reference Numbers, Checking Every Field Before Saving (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.topcv.vn",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 28 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Vietnam Data Entry Operator need?", "answer": "A DIGI-TEXX Vietnam data entry advert asks for English typing above 28 words a minute with an entry typing test, entering handwritten documents with English names, dates of birth and addresses. This speed is for English typing, advert-set, not a national standard. Practice here is English data-entry typing at 28 WPM."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["vietnam-van-thu-hanh-chinh", "malaysia-data-entry-clerk", "indonesia-data-entry-specialist"]
  },
  "vietnam-health-records-data-entry": {
    id: "vietnam-health-records-data-entry",
    name: "Vietnam Health Records Data Entry",
    fullName: "Vietnam Health Records Data Entry Typing Test",
    shortTag: "Health Records Entry",
    slug: "vietnam-health-records-data-entry",
    conductedBy: "Health record employers, Hanoi, Vietnam",
    category: "international",
    state: "Vietnam",
    posts: ["Health records data entry", "Nhan vien nhap lieu ho so suc khoe"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Mot tin tuyen dung nhap lieu ho so suc khoe tai Ha Noi yeu cau toc do go tu 50 den 60 tu moi phut, nhanh va chinh xac, nhap va kiem tra ho so kham suc khoe. Day la yeu cau cua tin tuyen dung, khong phai tieu chuan quoc gia. Hay luyen tap tieng Viet o day voi toc do 50 tu moi phut bang bo go Telex. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Hồ sơ sức khỏe chính xác, Tên, ngày sinh và kết quả khám, Kiểm tra từng trường dữ liệu (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.topcv.vn",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Vietnam Health Records Data Entry need?", "answer": "Mot tin tuyen dung nhap lieu ho so suc khoe tai Ha Noi yeu cau toc do go tu 50 den 60 tu moi phut, nhanh va chinh xac, nhap va kiem tra ho so kham suc khoe. Day la yeu cau cua tin tuyen dung, khong phai tieu chuan quoc gia. Hay luyen tap tieng Viet o day voi toc do 50 tu moi phut bang bo go Telex."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["vietnam-thu-ky-y-khoa", "vietnam-van-thu-hanh-chinh", "uae-medical-transcriptionist"]
  },
  "kenya-hansard-reporter": {
    id: "kenya-hansard-reporter",
    name: "Kenya Hansard Reporter",
    fullName: "Kenya Hansard Reporter Typing Test",
    shortTag: "Hansard Reporter",
    slug: "kenya-hansard-reporter",
    conductedBy: "County Assemblies, Kenya",
    category: "international",
    state: "Kenya",
    posts: ["Hansard Reporter III", "Hansard Reporter"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 30 WPM (5-Minute Practice Format)",
    overview: "A Kisumu County Assembly Service Board vacancy for Hansard Reporter III asks for Typing II at 30 WPM plus Audio Typing I and II, transcribing assembly and committee proceedings verbatim in English and Kiswahili. Senior grades in some county adverts ask higher speeds. Practice here is English copy typing at 30 WPM; audio typing is the core skill and is trained separately. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 30 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Assembly Proceedings Word for Word, Members, Motions and Records, Accuracy in the Hansard Record (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://kisumuassembly.go.ke",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 30 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Kenya Hansard Reporter need?", "answer": "A Kisumu County Assembly Service Board vacancy for Hansard Reporter III asks for Typing II at 30 WPM plus Audio Typing I and II, transcribing assembly and committee proceedings verbatim in English and Kiswahili. Senior grades in some county adverts ask higher speeds. Practice here is English copy typing at 30 WPM; audio typing is the core skill and is trained separately."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["kenya-secretary-copy-typist", "kenya-psc-office-administrator", "ghana-court-recorder"]
  },
  "kenya-judiciary-qa-transcriber": {
    id: "kenya-judiciary-qa-transcriber",
    name: "Kenya Judiciary QA Transcriber",
    fullName: "Kenya Judiciary QA Transcriber Typing Test",
    shortTag: "Judiciary Transcriber",
    slug: "kenya-judiciary-qa-transcriber",
    conductedBy: "Ajira Digital and Judiciary transcription programme, Kenya",
    category: "international",
    state: "Kenya",
    posts: ["Judiciary QA Transcriber", "Court Transcription QA"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 30 WPM (5-Minute Practice Format)",
    overview: "An Ajira Digital judiciary quality assurance transcription advert asks for a minimum typing speed of at least 30 WPM, verifying and editing transcripts of recorded court proceedings for the case tracking system. This is programme and advert-set, not a permanent Judiciary cadre standard. Practice here is English copy typing at 30 WPM. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 30,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 30 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Court Transcripts Checked Carefully, Case Numbers and Hearing Dates, Every Word of Record Verified (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.ajiradigital.go.ke",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 30 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Kenya Judiciary QA Transcriber need?", "answer": "An Ajira Digital judiciary quality assurance transcription advert asks for a minimum typing speed of at least 30 WPM, verifying and editing transcripts of recorded court proceedings for the case tracking system. This is programme and advert-set, not a permanent Judiciary cadre standard. Practice here is English copy typing at 30 WPM."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["kenya-secretary-copy-typist", "ghana-court-recorder", "kenya-hansard-reporter"]
  },
  "nigeria-data-entry-officer": {
    id: "nigeria-data-entry-officer",
    name: "Nigeria Data Entry Officer",
    fullName: "Nigeria Data Entry Officer Typing Test",
    shortTag: "Data Entry Officer",
    slug: "nigeria-data-entry-officer",
    conductedBy: "Private employers, Nigeria",
    category: "international",
    state: "Nigeria",
    posts: ["Data Entry Officer", "Data Entry Officer (IT)"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "A Lagos data entry officer advert asks for a typing speed of at least 40 WPM with high accuracy for ERP and spreadsheet production, stock and export data. This is advert-set, not a national standard. Practice here is English data-entry typing at 40 WPM with batch codes, quantities and names. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Production Data Entered Exactly, Batch Codes, Stock and Quantities, Checking Spreadsheets Before Saving (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.jobzilla.ng",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Nigeria Data Entry Officer need?", "answer": "A Lagos data entry officer advert asks for a typing speed of at least 40 WPM with high accuracy for ERP and spreadsheet production, stock and export data. This is advert-set, not a national standard. Practice here is English data-entry typing at 40 WPM with batch codes, quantities and names."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["nigeria-typist-secretariat-assistant", "south-africa-data-capturer", "nigeria-waec-typewriting"]
  },
  "nigeria-waec-typewriting": {
    id: "nigeria-waec-typewriting",
    name: "Nigeria WAEC Typewriting",
    fullName: "Nigeria WAEC Typewriting Typing Test",
    shortTag: "WAEC Typewriting",
    slug: "nigeria-waec-typewriting",
    conductedBy: "West African Examinations Council, Nigeria",
    category: "international",
    state: "Nigeria",
    posts: ["WAEC Typewriting candidate", "WASSCE Typewriting"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "The WAEC WASSCE Typewriting syllabus sets document production at 40 words per minute, including a five-minute speed and accuracy test set at 40 WPM. This is an examination standard, not one job cutoff. Practice here is English copy typing at 40 WPM over five minutes in the same spirit. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Office Documents at Examination Speed, Speed and Accuracy for Five Minutes, Letters, Tables and Clean Layout (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://www.waec.org.ng",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Nigeria WAEC Typewriting need?", "answer": "The WAEC WASSCE Typewriting syllabus sets document production at 40 words per minute, including a five-minute speed and accuracy test set at 40 WPM. This is an examination standard, not one job cutoff. Practice here is English copy typing at 40 WPM over five minutes in the same spirit."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["nigeria-typist-secretariat-assistant", "ghana-typist-records-assistant", "nigeria-data-entry-officer"]
  },
  "ghana-court-recorder": {
    id: "ghana-court-recorder",
    name: "Ghana Court Recorder",
    fullName: "Ghana Court Recorder Typing Test",
    shortTag: "Court Recorder",
    slug: "ghana-court-recorder",
    conductedBy: "Judicial Service of Ghana",
    category: "international",
    state: "Ghana",
    posts: ["Court Recorder", "Court Clerk Recorder"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 50 WPM (5-Minute Practice Format)",
    overview: "Judicial Service of Ghana court recorder adverts ask for a typing speed of 50 WPM, recording and transcribing court proceedings, orders and judgments and preparing cause lists. The same figure appeared in 2021 and 2024 adverts; it is advert-set, not claimed as a national standard. Practice here is English copy typing at 50 WPM. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 50,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 50 WPM; practice target 98 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 98 percent accuracy practice target; verify exact notice rules",
    passageType: "Court Proceedings Recorded Faithfully, Orders, Judgments and Cause Lists, Case Numbers and Hearing Dates (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://judicial.gov.gh",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 50 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 98 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Ghana Court Recorder need?", "answer": "Judicial Service of Ghana court recorder adverts ask for a typing speed of 50 WPM, recording and transcribing court proceedings, orders and judgments and preparing cause lists. The same figure appeared in 2021 and 2024 adverts; it is advert-set, not claimed as a national standard. Practice here is English copy typing at 50 WPM."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["ghana-typist-records-assistant", "kenya-hansard-reporter", "south-africa-ocj-court-typist"]
  },
  "ghana-us-embassy-admin-assistant": {
    id: "ghana-us-embassy-admin-assistant",
    name: "Ghana U.S. Embassy Admin Assistant",
    fullName: "Ghana U.S. Embassy Admin Assistant Typing Test",
    shortTag: "Embassy Admin Assistant",
    slug: "ghana-us-embassy-admin-assistant",
    conductedBy: "U.S. Embassy Accra, Ghana",
    category: "international",
    state: "Ghana",
    posts: ["Administrative Assistant (Secretary)", "Embassy Administrative Assistant"],
    typingRequired: true,
    skillTestType: "Typing Skill Test Benchmark 40 WPM (5-Minute Practice Format)",
    overview: "A U.S. State Department vacancy for an Administrative Assistant (Secretary) at the U.S. Embassy in Accra asks candidates to be able to type 40 WPM, with computer skills tested. This is an embassy employer requirement, not a Ghana civil service standard. Practice here is English copy typing at 40 WPM. Practice here is free and guest friendly; this score is not a certificate. Always verify your exact notice or advert.",
    qualifyingEnglishWpm: 40,
    durationMinutes: 5,
    accuracyRequirement: "Published/advert benchmark 40 WPM; practice target 95 percent accuracy over 5 minutes (accuracy is a site practice target where the source does not publish it)",
    supportedKeyboards: ['standard'],
    scoringMethod: "Net WPM = (Gross Words - Mistake Words) / Minutes at 95 percent accuracy practice target; verify exact notice rules",
    passageType: "Correspondence and Office Records, Schedules, Files and Visitors, Clear Letters Typed Accurately (original practice passages)",
    freeOrPro: 'free',
    officialSource: "https://erajobs.state.gov",
    notificationDate: '2026-12-29',
    lastVerified: '2026-12-29',
    status: 'Active',
    patternSummary: ["Requirement is notice/advert/employer-set as described; verify your exact document", "Published speed evidence in the overview; practice benchmark 40 WPM", "Shorthand, audio, dictation or native-script parts are separate where stated", "Practice here: 5 minutes, 95 percent accuracy target, free for guests"],
    instructions: ["Read your exact notice or advert first: speed, duration and correction rules come from that document.", "Accuracy before speed: wrong words reduce net speed, so clean typing scores more.", "Practise full 5-minute passages with names, dates, numbers and punctuation.", "Train shorthand, dictation, audio or native-language parts separately where your post requires them."],
    faqs: [{"question": "What typing speed does Ghana U.S. Embassy Admin Assistant need?", "answer": "A U.S. State Department vacancy for an Administrative Assistant (Secretary) at the U.S. Embassy in Accra asks candidates to be able to type 40 WPM, with computer skills tested. This is an embassy employer requirement, not a Ghana civil service standard. Practice here is English copy typing at 40 WPM."}, {"question": "Is TypingWallah affiliated with the conducting body?", "answer": "No. TypingWallah is an independent free practice simulator. Always verify rules, dates and pattern from the official source and your exact notice."}],
    relatedExams: ["ghana-civil-service-secretary", "ghana-typist-records-assistant", "egypt-bpo-customer-support"]
  }
};
