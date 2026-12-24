export interface TrainingPlanDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  phase: string;
  title: string;
  focus: string;
  durationMinutes: number;
  targetAccuracy: number;
}

export const THIRTY_DAY_TRAINING_PLAN: TrainingPlanDay[] = [
  // Week 1 — Posture & Home Row Precision
  { day: 1, week: 1, phase: 'Foundation', title: 'Home Row Anchor Check', focus: 'Sit upright, align fingers on ASDF / JKL;, complete 10-min slow accuracy drill.', durationMinutes: 15, targetAccuracy: 94 },
  { day: 2, week: 1, phase: 'Foundation', title: 'Spacebar Rhythm & Cadence', focus: 'Avoid pauses after short words; type evenly with opposite-thumb spacing.', durationMinutes: 15, targetAccuracy: 94 },
  { day: 3, week: 1, phase: 'Foundation', title: 'Top Row Reach Control', focus: 'Practice Q-P / top matras without shifting wrists off the palm rest.', durationMinutes: 15, targetAccuracy: 93 },
  { day: 4, week: 1, phase: 'Foundation', title: 'Bottom Row Stabilization', focus: 'Eliminate finger drift on Z-M and Hindi lower consonants.', durationMinutes: 15, targetAccuracy: 93 },
  { day: 5, week: 1, phase: 'Foundation', title: 'Opposite-Hand Shift Drill', focus: 'Hold opposite-hand Shift cleanly for capital letters and half-consonants.', durationMinutes: 15, targetAccuracy: 94 },
  { day: 6, week: 1, phase: 'Foundation', title: 'Weak Keys Isolation', focus: 'Run a custom mistake-only drill targeting your top 5 heatmap error keys.', durationMinutes: 15, targetAccuracy: 95 },
  { day: 7, week: 1, phase: 'Foundation', title: 'Week 1 Benchmark Test', focus: 'Take one uninterrupted 5-min test and record Net WPM & accuracy baseline.', durationMinutes: 15, targetAccuracy: 94 },

  // Week 2 — Accuracy Discipline & Backspace Control
  { day: 8, week: 2, phase: 'Precision', title: 'Backspace-Aware Practice', focus: 'Pause mentally before striking double letters to cut unnecessary backspaces.', durationMinutes: 20, targetAccuracy: 95 },
  { day: 9, week: 2, phase: 'Precision', title: 'Punctuation & Purna Viram', focus: 'Drill commas, periods, hyphens, quotes, and Devanagari Purna Viram (।).', durationMinutes: 20, targetAccuracy: 95 },
  { day: 10, week: 2, phase: 'Precision', title: 'Matra & Conjunct Fluency', focus: 'Practice Hindi chhoti-i (ि), reph (र्), and half-letter transitions.', durationMinutes: 20, targetAccuracy: 94 },
  { day: 11, week: 2, phase: 'Precision', title: 'Number Row Confidence', focus: 'Type dates, section numbers, and statistical sentences accurately.', durationMinutes: 20, targetAccuracy: 94 },
  { day: 12, week: 2, phase: 'Precision', title: 'Zero-Skip Tracking Drill', focus: 'Read one word ahead on the screen to prevent omitted/extra words.', durationMinutes: 20, targetAccuracy: 96 },
  { day: 13, week: 2, phase: 'Precision', title: 'Daily Challenge + Review', focus: 'Complete today’s Daily Challenge and inspect every half vs. full mistake.', durationMinutes: 20, targetAccuracy: 95 },
  { day: 14, week: 2, phase: 'Precision', title: 'Week 2 Checkpoint (10 Min)', focus: 'Run a full 10-min practice passage matching your target exam language.', durationMinutes: 20, targetAccuracy: 95 },

  // Week 3 — Endurance & Controlled Speed Building
  { day: 15, week: 3, phase: 'Speed & Stamina', title: 'Steady Pace Cruise', focus: 'Hold a consistent WPM 2–3 words below peak to keep accuracy above 95%.', durationMinutes: 25, targetAccuracy: 95 },
  { day: 16, week: 3, phase: 'Speed & Stamina', title: 'Long Administrative Prose', focus: 'Type 300+ word governance and judicial passages without resting hands.', durationMinutes: 25, targetAccuracy: 94 },
  { day: 17, week: 3, phase: 'Speed & Stamina', title: 'Short Burst Intervals', focus: 'Alternate two 2-min brisk sprints with one 5-min calm accuracy recovery.', durationMinutes: 25, targetAccuracy: 94 },
  { day: 18, week: 3, phase: 'Speed & Stamina', title: 'Official Exam Rule Drill', focus: 'Enable your exam’s Backspace/error rule to feel realistic penalty pressure.', durationMinutes: 25, targetAccuracy: 95 },
  { day: 19, week: 3, phase: 'Speed & Stamina', title: 'Heatmap Error Elimination', focus: 'Practice weak words generated from your last three test sessions.', durationMinutes: 20, targetAccuracy: 96 },
  { day: 20, week: 3, phase: 'Speed & Stamina', title: '15-Minute Endurance Run', focus: 'Simulate CPCT / CGL DEST duration focusing on calm breathing past minute 10.', durationMinutes: 25, targetAccuracy: 94 },
  { day: 21, week: 3, phase: 'Speed & Stamina', title: 'Week 3 Benchmark Test', focus: 'Compare Net WPM & error % against Day 7 baseline.', durationMinutes: 25, targetAccuracy: 95 },

  // Week 4 — Exam-Day Simulation & Peak Consistency
  { day: 22, week: 4, phase: 'Exam Readiness', title: 'Hard Difficulty Passage', focus: 'Tackle dense legal, banking, or technical vocabulary without rushing.', durationMinutes: 25, targetAccuracy: 94 },
  { day: 23, week: 4, phase: 'Exam Readiness', title: 'Bilingual Switching Check', focus: 'Warm up English (5 min) then switch smoothly to Hindi Mangal (10 min).', durationMinutes: 25, targetAccuracy: 94 },
  { day: 24, week: 4, phase: 'Exam Readiness', title: 'Full Mock Simulation #1', focus: 'Run your primary exam simulator end-to-end with zero pauses.', durationMinutes: 30, targetAccuracy: 95 },
  { day: 25, week: 4, phase: 'Exam Readiness', title: 'Mistake Audit & Recovery', focus: 'Turn all omitted & spelling mistakes from Mock #1 into a focused drill.', durationMinutes: 20, targetAccuracy: 96 },
  { day: 26, week: 4, phase: 'Exam Readiness', title: 'Full Mock Simulation #2', focus: 'Test with a fresh unseen syllabus passage under exact exam duration.', durationMinutes: 30, targetAccuracy: 95 },
  { day: 27, week: 4, phase: 'Exam Readiness', title: 'Fatigue Resistance Drill', focus: 'Complete two back-to-back 10-min tests maintaining steady net speed.', durationMinutes: 25, targetAccuracy: 95 },
  { day: 28, week: 4, phase: 'Exam Readiness', title: 'Light Accuracy Tune-Up', focus: 'Low-stress session emphasizing clean strokes and confident rhythm.', durationMinutes: 15, targetAccuracy: 96 },
  { day: 29, week: 4, phase: 'Exam Readiness', title: 'Final Dress Rehearsal', focus: 'One official-rule mock test at exam-day seating height and lighting.', durationMinutes: 25, targetAccuracy: 96 },
  { day: 30, week: 4, phase: 'Exam Readiness', title: '30-Day Mastery Evaluation', focus: 'Record your final personal best, review progress, and stay exam-ready.', durationMinutes: 20, targetAccuracy: 96 }
];
