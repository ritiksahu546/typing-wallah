import { ExamId } from '../types';

export type RuleSourceType = 'official' | 'site_standard';

export interface ExamScoringRuleSpec {
  examId: ExamId;
  /** Overall badge for the exam's primary scoring rules */
  overallRuleSource: RuleSourceType;
  overallSourceLabel: string;
  sourceReference: string;
  /** Backspace behavior enforced in Official Exam Mode */
  backspaceAllowed: boolean;
  backspaceSummary: string;
  backspaceSource: RuleSourceType;
  /** Whether the exam evaluates / publishes Key Depressions Per Hour (KDPH) */
  usesKdph: boolean;
  kdphTargetEnglish?: number;
  kdphTargetHindi?: number;
  kdphSummary?: string;
  kdphSource?: RuleSourceType;
  /** Full vs Half mistake evaluation rules */
  fullMistakeRule: string;
  halfMistakeRule: string;
  mistakeRuleSource: RuleSourceType;
  /** Net WPM and error penalty calculation */
  netWpmFormula: string;
  netWpmSource: RuleSourceType;
  /** Qualifying speed & error cutoff summary */
  qualifyingSummary: string;
  qualifyingSource: RuleSourceType;
  /** Optional merit-marks note (e.g., Delhi Police HCM 25 marks) */
  meritMarksNote?: string;
}

/**
 * Per-Exam Scoring Fidelity Matrix for all 21 Government Exam Simulators.
 *
 * Honesty Principle:
 * - Rules explicitly published in official recruitment notifications / rulebooks
 *   (e.g., SSC Full & Half mistake guidelines, RRB NTPC 5% free + 10x penalty,
 *   MP CPCT 30/20 WPM cutoffs, SSC DEST 2,000 KD / 8,000 KDPH, SCI JCA 3% error)
 *   are marked `official`.
 * - Rules that vary across recruitment cycles/high courts or represent Typing Wallah's
 *   evaluation model where an official notification does not publish an exact equation
 *   are explicitly marked `site_standard` ("Site Standard Rule").
 */
export const EXAM_SCORING_RULES: Record<ExamId, ExamScoringRuleSpec> = {
  cpct: {
    examId: 'cpct',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official MP CPCT Norms (MAP_IT Rule Book v1.5)',
    sourceReference: 'MAP_IT MP CPCT Rule Book v1.5 sec. 3.9 + Typing Test Assessment formula (cpct.mp.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Backspace works in official MP CPCT typing software to edit typed text.',
    backspaceSource: 'official',
    usesKdph: false,
    fullMistakeRule: 'Words are split on spaces and compared position-by-position with the passage: any word that does not match exactly (including case/punctuation differences, skipped or extra words shifting later comparisons) is an incorrect word and earns no net speed.',
    halfMistakeRule: 'No half mistakes in CPCT: a word is either correct (counts in Net Words) or incorrect (counts only in Gross Words). There is no extra penalty per mistake.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'NWPM = Correct Words / Time Taken (min); GWPM = (Correct + Incorrect Words) / Time Taken; Accuracy % = NWPM x 100 / GWPM (reference only).',
    netWpmSource: 'official',
    qualifyingSummary: 'Minimum 30 NWPM (English) / 20 NWPM (Hindi Mangal) in the 15-minute test = 50% scaled score; higher NWPM scales to 60-100% in language-wise brackets. No separate accuracy or error % cutoff.',
    qualifyingSource: 'official'
  },

  'ssc-chsl': {
    examId: 'ssc-chsl',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per SSC Official Evaluation Guidelines',
    sourceReference: 'SSC Tier-II Skill Test Notice & Mistake Evaluation Guidelines (ssc.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Backspace and editing within typed text are permitted during the 10-minute session.',
    backspaceSource: 'official',
    usesKdph: true,
    kdphTargetEnglish: 10500,
    kdphTargetHindi: 9000,
    kdphSummary: '10,500 KDPH (1,750 key depressions in 10 min) for English; 9,000 KDPH (1,500 depressions) for Hindi.',
    kdphSource: 'official',
    fullMistakeRule: 'Every omission of a word/figure, substitution of a wrong word/figure, or addition of an extra word counts as 1 Full Mistake.',
    halfMistakeRule: 'Spacing errors, wrong capitalization, punctuation errors, and transposition/minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'Net WPM = Gross WPM − (Effective Mistakes / Minutes); Error % = (Full + 0.5 × Half) / Total Words × 100.',
    netWpmSource: 'official',
    qualifyingSummary: '35 WPM (English) / 30 WPM (Hindi) in 10 minutes with ≤ 7% mistakes for UR (≤ 10% for Reserved).',
    qualifyingSource: 'official'
  },

  'ssc-cgl-dest': {
    examId: 'ssc-cgl-dest',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per SSC CGL DEST Official Notice',
    sourceReference: 'SSC CGL Tier-II Module-II DEST Guidelines (ssc.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Candidates may use Backspace to correct errors before submitting within 15 minutes.',
    backspaceSource: 'official',
    usesKdph: true,
    kdphTargetEnglish: 8000,
    kdphSummary: '8,000 KDPH benchmark (2,000 key depressions in 15 minutes, approx. 27 WPM).',
    kdphSource: 'official',
    fullMistakeRule: 'Complete word omission, substitution of a wrong word/figure, or insertion of extra words counts as 1 Full Mistake.',
    halfMistakeRule: 'Wrong capitalization, spacing/punctuation errors, and minor character errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'KDPH = (Total Key Depressions / Minutes) × 60; Net WPM = (Gross Words − Mistakes) / Minutes.',
    netWpmSource: 'official',
    qualifyingSummary: '2,000 key depressions in 15 minutes (~8,000 KDPH) with ≤ 5% error cutoff (UR standard).',
    qualifyingSource: 'official'
  },

  'ssc-selection-post': {
    examId: 'ssc-selection-post',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per SSC Skill Test Standard',
    sourceReference: 'SSC Selection Posts Skill Test Guidelines (ssc.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Standard SSC computer typing interface permits Backspace corrections.',
    backspaceSource: 'official',
    usesKdph: true,
    kdphTargetEnglish: 10500,
    kdphTargetHindi: 9000,
    kdphSummary: '10,500 KDPH (English, 1,750 strokes / 10 min) or 9,000 KDPH (Hindi, 1,500 strokes / 10 min) for LDC/DEO posts.',
    kdphSource: 'official',
    fullMistakeRule: 'Word omissions, substitutions, and extra added words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, spacing, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'Error % = (Full Mistakes + 0.5 × Half Mistakes) / Total Words × 100; Net WPM = Gross WPM − (Mistakes / Minutes).',
    netWpmSource: 'official',
    qualifyingSummary: '35 WPM (English) / 30 WPM (Hindi) in 10 minutes with ≤ 7% permissible error for UR.',
    qualifyingSource: 'official'
  },

  'ssc-steno': {
    examId: 'ssc-steno',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official SSC Mistake Rules (Site Standard speed benchmark)',
    sourceReference: 'SSC Stenographer Grade C & D Evaluation Guidelines (ssc.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Backspace and text editing are permitted during computer transcription.',
    backspaceSource: 'official',
    usesKdph: false,
    fullMistakeRule: 'Every omission of a word/figure, substitution of a wrong word, or addition of a word not in master text counts as 1 Full Mistake.',
    halfMistakeRule: 'Wrong spelling, singular/plural error, wrong capitalization, and punctuation omissions count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'Error % = (Full Mistakes + 0.5 × Half Mistakes) / Total Words × 100; Net WPM tracked via site standard.',
    netWpmSource: 'official',
    qualifyingSummary: '≤ 5% mistakes (Grade C UR) / ≤ 7% mistakes (Grade D UR); site practice speed benchmark 30 WPM Eng / 25 WPM Hin.',
    qualifyingSource: 'site_standard'
  },

  'rrb-ntpc': {
    examId: 'rrb-ntpc',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per Indian Railways RRB NTPC Formula',
    sourceReference: 'RRB NTPC CEN Typing Skill Test (TST) Instructions (rrbcdg.gov.in)',
    backspaceAllowed: false,
    backspaceSummary: 'Disabled in Exam Mode — RRB TST disables editing/spell-check tools; Typing Wallah locks Backspace in Exam Mode.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Omitted, substituted, or extra words count as 1 Full Mistake; first 5% of total typed words are ignored as free mistakes.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes (total mistakes = Full + 0.5 × Half).',
    mistakeRuleSource: 'official',
    netWpmFormula: 'Net WPM = (Total Words Typed − (Excess Mistakes beyond 5% × 10)) / 10 Minutes.',
    netWpmSource: 'official',
    qualifyingSummary: '30 Net WPM (English) / 25 Net WPM (Hindi Mangal) in 10 minutes after 10× excess mistake deduction.',
    qualifyingSource: 'official'
  },

  'delhi-police-hcm': {
    examId: 'delhi-police-hcm',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official 25-Mark Speed Brackets (Site Standard error model)',
    sourceReference: 'Delhi Police Head Constable (Ministerial) Standing Order (delhipolice.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting (candidates may also toggle Backspace Lock in Settings for strict drills).',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Whole word omissions, substitutions, and extra inserted words count as 1 Full Mistake.',
    halfMistakeRule: 'Case, punctuation, and minor spelling mismatches count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Mistakes) / 10 Minutes; Merit Marks awarded out of 25 by Net WPM bracket.',
    netWpmSource: 'official',
    qualifyingSummary: '≥ 30 WPM Eng / ≥ 25 WPM Hin for 10 marks; up to 25 merit marks at 50+ Net WPM (≥ 90% accuracy recommended).',
    qualifyingSource: 'official',
    meritMarksNote: 'English Brackets: 30–34 WPM = 10m · 35–39 = 12m · 40–44 = 15m · 45–49 = 18m · 50+ = 25m (out of 25).'
  },

  'high-court': {
    examId: 'high-court',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Site Standard Judicial Rule (varies by High Court notice)',
    sourceReference: 'Consolidated High Court Clerk / Typist Skill Test Norms (Site Standard)',
    backspaceAllowed: false,
    backspaceSummary: 'Disabled in Exam Mode — Several High Courts restrict Backspace; toggleable in Settings for courts that allow it.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Word omissions, wrong legal word substitutions, and extra words count as 1 Full Mistake (1 word deducted).',
    halfMistakeRule: 'Capitalization, punctuation, and single-character errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Total Mistake Words) / Test Minutes (1 Error = 1 Word deduction).',
    netWpmSource: 'site_standard',
    qualifyingSummary: '35 Net WPM (English) / 30 Net WPM (Hindi) in 10 minutes with ≥ 90% accuracy (Site Standard benchmark).',
    qualifyingSource: 'site_standard'
  },

  'patna-hc': {
    examId: 'patna-hc',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official Patna HC Cutoffs (with Site Standard mistake model)',
    sourceReference: 'High Court of Judicature at Patna Recruitment Guidelines (patnahighcourt.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Patna HC exam instructions allow editing typed text contents during the test window.',
    backspaceSource: 'official',
    usesKdph: false,
    fullMistakeRule: 'Omitted words, substituted words, and extra inserted words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Total Mistake Words) / 10 Minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '40 Net WPM (English) / 30 Net WPM (Hindi) in 10 minutes with ≥ 90% minimum accuracy.',
    qualifyingSource: 'official'
  },

  'supreme-court-jca': {
    examId: 'supreme-court-jca',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per Supreme Court JCA Gazette Notice',
    sourceReference: 'Supreme Court of India Junior Court Assistant Notice (main.sci.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard default (official notice specifies speed & 3% mistake limit without prohibiting backspace).',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Omitted, substituted, and extra words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 10 Minutes; Error % must not exceed 3.0%.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'English Only: ≥ 35 Net WPM in 10 minutes with strictly ≤ 3.0% maximum permissible mistakes.',
    qualifyingSource: 'official'
  },

  upsssc: {
    examId: 'upsssc',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official UPSSSC Cutoffs (Site Standard penalty model)',
    sourceReference: 'UPSSSC Junior Assistant Recruitment Notification (upsssc.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting (UPSSSC computer typing sessions typically permit backspace editing).',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Omitted, substituted, and extra words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling mismatches count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 5 Minutes (evaluated independently per language).',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Both mandatory: ≥ 30 Net WPM (English) & ≥ 25 Net WPM (Hindi Mangal) in 5-minute tests (≥ 85% site accuracy target).',
    qualifyingSource: 'official'
  },

  'bssc-bihar': {
    examId: 'bssc-bihar',
    overallRuleSource: 'official',
    overallSourceLabel: 'Official BSSC Speed Cutoffs (Site Standard mistake model)',
    sourceReference: 'Bihar Staff Selection Commission (BSSC) Typing Notice (bssc.bihar.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting (can be locked in Settings for stricter accuracy training).',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Omitted words, substitutions, and extra words count as 1 Full Mistake.',
    halfMistakeRule: 'Punctuation, capitalization, and minor matra/spelling slips count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 10 Minutes; mistake rate must be ≤ 2.0%.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '≥ 35 Net WPM (English) / ≥ 30 Net WPM (Hindi Mangal) in 10 minutes with strict ≤ 2.0% error ceiling.',
    qualifyingSource: 'official'
  },

  dsssb: {
    examId: 'dsssb',
    overallRuleSource: 'official',
    overallSourceLabel: 'Verified per DSSSB Skill Test Benchmark',
    sourceReference: 'DSSSB Junior Assistant / LDC Notification (dsssb.delhi.gov.in)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting matching standard DSSSB computer typing halls.',
    backspaceSource: 'site_standard',
    usesKdph: true,
    kdphTargetEnglish: 10500,
    kdphTargetHindi: 9000,
    kdphSummary: '10,500 KDPH (English / 35 WPM) or 9,000 KDPH (Hindi / 30 WPM) over 10 minutes.',
    kdphSource: 'official',
    fullMistakeRule: 'Word omissions, substitutions, and extra insertions count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 10 Minutes; KDPH = (Depressions / Min) × 60.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '≥ 35 Net WPM English (10,500 KDPH) or ≥ 30 Net WPM Hindi (9,000 KDPH) with ≤ 5.0% mistake limit.',
    qualifyingSource: 'official'
  },

  'state-gov': {
    examId: 'state-gov',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Site Standard Rule (multi-state secretarial benchmark)',
    sourceReference: 'Typing Wallah Standard State Ministerial Benchmark (varies by state board)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting (verify individual state PSC/board circular before exam day).',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Omitted, substituted, and extra words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 10 Minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '≥ 30 Net WPM (English) / ≥ 25 Net WPM (Hindi) in 10 minutes with ≤ 8% error limit (Site Standard).',
    qualifyingSource: 'site_standard'
  },

  'autonomous-inst': {
    examId: 'autonomous-inst',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Site Standard Rule (NTA / AIIMS JAA pattern)',
    sourceReference: 'AIIMS CRE / NTA Autonomous Institute Skill Test Pattern (Site Standard)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed — Site Standard setting matching NTA computer-based typing portals.',
    backspaceSource: 'site_standard',
    usesKdph: true,
    kdphTargetEnglish: 10500,
    kdphTargetHindi: 9000,
    kdphSummary: '10,500 KDPH (English, 1,750 depressions / 10 min) or 9,000 KDPH (Hindi, 1,500 depressions / 10 min).',
    kdphSource: 'site_standard',
    fullMistakeRule: 'Word omissions, substitutions, and extra words count as 1 Full Mistake.',
    halfMistakeRule: 'Capitalization, punctuation, and minor spelling errors count as 0.5 Half Mistakes.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words − Effective Mistake Words) / 10 Minutes; KDPH = (Depressions / Min) × 60.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '≥ 35 Net WPM (English) / ≥ 30 Net WPM (Hindi) with ≤ 7% error cutoff (Site Standard).',
    qualifyingSource: 'site_standard'
  },
  'nepal-lok-sewa': {
    examId: 'nepal-lok-sewa',
    overallRuleSource: 'official',
    overallSourceLabel: 'Lok Sewa Aayog Syllabus Pattern (psc.gov.np)',
    sourceReference: 'Lok Sewa Aayog Kharidar/Nayab Subba syllabus (approved 4 July 2024) and Computer Operator syllabus (psc.gov.np); verify your vacancy notice',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; confirm centre software rules from your notice.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'A wrong word is deducted from total words typed before dividing by 5 minutes; missing punctuation makes the word incorrect.',
    halfMistakeRule: 'No half mistakes in the Lok Sewa table: speed is correct words per minute.',
    mistakeRuleSource: 'official',
    netWpmFormula: 'Correct WPM = (Total Words Typed - Wrong Words) / 5 Minutes.',
    netWpmSource: 'official',
    qualifyingSummary: 'Kharidar/Nayab Subba: Devanagari 150 words / 5 min, full marks at 25 correct WPM; English 200 words / 5 min, full marks at 30 correct WPM. Computer Operator texts are longer (200 / 225 words).',
    qualifyingSource: 'official'
  },
  'pakistan-fpsc': {
    examId: 'pakistan-fpsc',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'FPSC Advertisement Pattern (fpsc.gov.pk) — verify your advertisement',
    sourceReference: 'FPSC advertisements commonly list LDC/UDC English typing about 30 WPM and Stenotypist (BS-14) 80 WPM shorthand / 40 WPM typing; exact speed, duration and backspace rules are advertisement-specific',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; centre software rules vary by advertisement, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (site standard evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'LDC/UDC about 30 WPM English; Stenotypist about 40 WPM typing plus 80 WPM shorthand (advertisement-specific).',
    qualifyingSource: 'site_standard'
  },
  'pakistan-ppsc': {
    examId: 'pakistan-ppsc',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'PPSC Advertisement Pattern (ppsc.gop.pk) — verify your advertisement',
    sourceReference: 'PPSC Junior Clerk (BS-11) advertisements commonly list English typing about 25 WPM on computer after the written test; exact speed, duration and backspace rules are advertisement-specific',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; centre software rules vary by advertisement, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (site standard evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Junior Clerk (BS-11) about 25 WPM English on computer (advertisement-specific).',
    qualifyingSource: 'site_standard'
  },
  'bangladesh-bpsc': {
    examId: 'bangladesh-bpsc',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Bangladesh Government Circular Pattern (bpsc.gov.bd) — verify your circular',
    sourceReference: 'Bangladesh government computer personnel circulars commonly list Computer Operator / Stenotypist typing of at least 30 WPM English and 25 WPM Bangla with a Standard Aptitude Test; Office Assistant commonly 20 WPM in both; exact rules are circular-specific',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; centre software rules vary by circular, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (site standard evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Computer Operator / Stenotypist about 30 WPM English and 25 WPM Bangla; Office Assistant about 20 WPM in both (circular-specific).',
    qualifyingSource: 'site_standard'
  },
  'usa-federal-clerk': {
    examId: 'usa-federal-clerk',
    overallRuleSource: 'official',
    overallSourceLabel: 'US OPM Clerical Qualification Standard (opm.gov) — verify your USAJobs announcement',
    sourceReference: 'OPM group qualification standard for clerical and administrative support positions: Clerk-Typist GS-2 to GS-4 and Office Automation Clerk/Assistant at any grade require 40 WPM based on a five minute sample with three or fewer errors; proof by performance test, authorised certificate, or self-certification an agency may verify; results accepted for three years',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; the OPM standard defines speed and errors, not centre software, so train to finish almost error-free.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words; the federal standard allows three or fewer errors in the 5-minute sample.',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard evaluation of the error limit).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; qualified at >= 40 WPM with three or fewer mistake words.',
    netWpmSource: 'site_standard',
    qualifyingSummary: '40 WPM on a 5-minute sample with three or fewer errors (OPM standard).',
    qualifyingSource: 'official'
  },
  'usa-california': {
    examId: 'usa-california',
    overallRuleSource: 'official',
    overallSourceLabel: 'CalHR Typing Certification Requirements (calcareers.ca.gov) — verify your class specification',
    sourceReference: 'CalHR: typing certification required for California state civil service clerical positions such as Office Assistant (Typing) and Office Technician (Typing); departments honour certificates issued within the last four years from a five minute proctored test with a minimum of 40 WPM; unproctored or shorter tests are not accepted',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; your proctored certificate provider sets test conditions, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (site standard practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice target >= 40 WPM over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Minimum 40 WPM on a 5-minute proctored certificate test, honoured for four years (CalHR). Practice here is not a certificate.',
    qualifyingSource: 'official'
  },
  'sri-lanka-stenographer': {
    examId: 'sri-lanka-stenographer',
    overallRuleSource: 'official',
    overallSourceLabel: 'Ministry of Justice Labour Tribunal Stenographer Notice, 2 May 2023 (moj.gov.lk) — verify your gazette notice',
    sourceReference: 'Recruitment to the Post of Labour Tribunal Stenographer (Open Basis) 2023: English computer typewriting approximately 600 words in 20 minutes at 30 WPM, 100 marks, pass mark 40 percent; Sinhala/Tamil approximately 400 words in 20 minutes at 20 WPM; shorthand separate (English 120 WPM, Sinhala/Tamil 90 WPM dictation for five minutes)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; the notice defines speed, duration and marks, not centre software, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation; official marks are awarded by the designated authority).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 30 WPM over 20 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'English typewriting approx. 600 words / 20 minutes at 30 WPM, 100 marks, 40 percent pass mark; Sinhala/Tamil approx. 400 words / 20 minutes at 20 WPM; shorthand separate.',
    qualifyingSource: 'official'
  },
  'canada-federal-secretary': {
    examId: 'canada-federal-secretary',
    overallRuleSource: 'official',
    overallSourceLabel: 'Government of Canada Secretary Classification Description (ont-sat-ths.tpsgc-pwgsc.gc.ca) — verify your GC Jobs poster',
    sourceReference: 'Minimum typing level for all secretaries is forty (40) words per minute with a maximum 5 percent error rate (CGSB standard as amended in the Secretary classification description); duration and assessment format are set by each department job poster',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; the classification sets speed and error rate, not centre software, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with error rate <= 5 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Minimum 40 WPM, maximum 5 percent error rate for secretaries; duration/format per GC Jobs poster; bilingual posts may require French.',
    qualifyingSource: 'official'
  },
  'uk-nhs-medical-secretary': {
    examId: 'uk-nhs-medical-secretary',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'NHS Jobs trust person specifications (jobs.nhs.uk) — verify your exact advertisement',
    sourceReference: 'No single national test; published NHS trust advertisements commonly require 50-60 WPM, often accurate audio typing, some trusts 40 WPM; practice benchmark here is 50 WPM at 95 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; trusts set speed and format, not centre software, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 50 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Trust-advertised speed commonly 50-60 WPM, often audio typing; no single national test; verify your NHS Jobs advertisement.',
    qualifyingSource: 'site_standard'
  },
  'uk-police-call-handler': {
    examId: 'uk-police-call-handler',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'UK police force vacancy notices — verify your exact force notice',
    sourceReference: 'No single national test; published force requirements commonly range 26-35 WPM, sometimes with an accuracy condition; practice benchmark here is 35 WPM at 90 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; forces set speed and format, not centre software, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); some forces count spelling and punctuation against candidates.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 35 WPM with accuracy >= 90 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Force-published speed commonly 26-35 WPM, sometimes with accuracy condition; no single national test; verify your force notice.',
    qualifyingSource: 'site_standard'
  },
  'australia-aps-admin': {
    examId: 'australia-aps-admin',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'APSJobs job information packs (apsjobs.gov.au) — verify your exact role',
    sourceReference: 'No single national test; most APS roles do not test typing, administrative roles that do commonly expect 40-60 WPM stated in the job pack; practice benchmark here is 40 WPM at 95 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; agencies set speed and format, not centre software, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Agency-advertised speed commonly 40-60 WPM where tested; most APS roles do not test typing; verify your APSJobs job pack.',
    qualifyingSource: 'site_standard'
  },
  'australia-court-transcription': {
    examId: 'australia-court-transcription',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'State court position descriptions (e.g. iworkfor.sa.gov.au) — verify your exact role',
    sourceReference: 'No single national test; South Australia Audio Reporter specification 70-80 WPM at 98 percent accuracy, NSW Sound Reporter minimum 50 WPM, contractors commonly 75 WPM; practice benchmark here is 70 WPM at 98 percent accuracy over 5 minutes copy typing (real work is audio based)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; employers set speed, accuracy and audio format, so train with very high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation); in real transcripts a dropped word can reverse evidence.',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); court style guides count punctuation strictly.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 70 WPM with accuracy >= 98 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Employer-published speed 50-80 WPM with very high accuracy; no single national test; verify your position description.',
    qualifyingSource: 'site_standard'
  },
  'philippines-govt-clerk': {
    examId: 'philippines-govt-clerk',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Agency vacancy notices (CSC exam itself has no typing module) — verify your exact post',
    sourceReference: 'No single national test; CSC Career Service Examination has no typing module, agencies/LGUs that test clerk and encoder hiring commonly use 30-40 WPM; practice benchmark here is 35 WPM at 95 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; agencies set speed and format, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard).',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 35 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Agency-tested speed commonly 30-40 WPM where tested; CSC exam itself has no typing module; verify your vacancy notice.',
    qualifyingSource: 'site_standard'
  },
  'philippines-bpo': {
    examId: 'philippines-bpo',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Employer hiring screens — ask your recruiter for the exact account figure',
    sourceReference: 'No single industry standard; voice accounts commonly 30-35 WPM, chat/email 40-50 WPM, data entry posts 35-50 WPM; practice benchmark here is 40 WPM at 95 percent accuracy over 5 minutes (real screens often 1-3 minutes)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; employers set speed, accuracy and test length, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); quality review counts spelling strictly.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Employer-screened speed commonly 30-50 WPM by account type; no single industry standard; verify with your recruiter.',
    qualifyingSource: 'site_standard'
  },
  'uae-admin-document-controller': {
    examId: 'uae-admin-document-controller',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Employer advertisements (no single national typing exam) — verify your exact post',
    sourceReference: 'No single national test; UAE administration and data entry posts commonly 35-45 WPM English, typist and typing centre posts commonly 40-50 WPM, premium bilingual listings more, Arabic around 30 WPM where required; practice benchmark here is 40 WPM English at 95 percent accuracy over 5 minutes (Arabic planned later)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; employers set speed, accuracy and languages, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); names and document numbers count strictly in real transactions.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Employer-tested speed commonly 35-50 WPM English where tested; no single national typing exam; verify your advertisement.',
    qualifyingSource: 'site_standard'
  },
  'malaysia-spa-pembantu-tadbir': {
    examId: 'malaysia-spa-pembantu-tadbir',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'SPA application (no typing speed set) + JPA service examination — verify your syllabus',
    sourceReference: 'SPA sets no typing speed to apply for Pembantu Tadbir / Pembantu Setiausaha Pejabat; JPA service exam transcript 20 WPM with at most 4 percent errors (notes 30 WPM), Pembantu Tadbir ISAC computer test; practice benchmark here is 30 WPM Bahasa Melayu + English at 96 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; the JPA transcript allowance is at most 4 percent errors, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); names and identity numbers count strictly in real records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 30 WPM with accuracy >= 96 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'No SPA typing speed at application; JPA transcript 20 WPM, max 4 percent errors; verify your advertisement and syllabus.',
    qualifyingSource: 'site_standard'
  },
  'south-africa-dpsa-admin': {
    examId: 'south-africa-dpsa-admin',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'DPSA vacancy circulars (advert-set requirement, no single national typing exam) — verify your circular',
    sourceReference: 'No single national test; administration commonly 35-45 WPM where printed, data capturing up to about 55 WPM, some posts ask a supervised typing certificate; practice benchmark here is 40 WPM English at 95 percent accuracy over 5 minutes (Afrikaans/isiZulu planned later)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; each advert sets speed and certificate requirements, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); identity numbers and reference numbers count strictly in real records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Advert-set speed commonly 35-55 WPM where printed; no single national typing exam; verify your DPSA circular.',
    qualifyingSource: 'site_standard'
  },
  'south-africa-ocj-court-typist': {
    examId: 'south-africa-ocj-court-typist',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'OCJ Typist adverts in DPSA circulars (Grade 12, 35 WPM printed) — verify your circular',
    sourceReference: 'OCJ Typist adverts repeatedly print Grade 12 plus typing at 35 WPM for court orders and documents, some posts dictaphone typing; practice benchmark here is 35 WPM English at 95 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; court documents must match the file exactly, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); names, case numbers and dates count strictly in real court documents.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 35 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'OCJ Typist adverts repeatedly print 35 WPM with Grade 12; verify your DPSA circular.',
    qualifyingSource: 'site_standard'
  },
  'singapore-public-service-admin': {
    examId: 'singapore-public-service-admin',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Careers@Gov agency postings (agency-set requirements, no centralised typing exam) — verify your posting',
    sourceReference: 'No centralised PSD typing exam; admin adverts ask MS Office proficiency and records management, admin employers commonly expect 40-50 WPM; practice benchmark here is 40 WPM English at 95 percent accuracy over 5 minutes (Mandarin/Malay/Tamil planned later, Hansard stenotype never claimed)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; each agency sets its own requirements, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); reference numbers and identity numbers count strictly in real records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Agency-set requirements via Careers@Gov; no centralised typing exam; verify your posting.',
    qualifyingSource: 'site_standard'
  },
  'singapore-banking-customer-ops': {
    examId: 'singapore-banking-customer-ops',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Singapore banking / customer service employers (employer screening, no single industry exam) — verify your posting',
    sourceReference: 'Banking operations and customer support employers commonly prefer 50-60 WPM; practice benchmark here is 50 WPM English at 95 percent accuracy over 5 minutes',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; amounts and account numbers must be exact, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); amounts, account numbers and dates count strictly in real banking records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 50 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Employer-preferred 50-60 WPM; no single industry exam; verify your posting.',
    qualifyingSource: 'site_standard'
  },
  'ireland-public-service-clerical': {
    examId: 'ireland-public-service-clerical',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'Public Appointments Service / publicjobs.ie competition booklets (no national typing standard) — verify your booklet',
    sourceReference: 'No national typing standard; Clerical Officer competitions generally use online aptitude tests and interview, clerical employers commonly expect 35-50 WPM where typing is checked; practice benchmark here is 40 WPM English at 95 percent accuracy over 5 minutes (Irish Gaeilge planned later)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; registers and letters must be exact, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); reference numbers and dates count strictly in real records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 40 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'No national typing standard; verify stages in your publicjobs competition booklet.',
    qualifyingSource: 'site_standard'
  },
  'ireland-hse-medical-legal-secretary': {
    examId: 'ireland-hse-medical-legal-secretary',
    overallRuleSource: 'site_standard',
    overallSourceLabel: 'HSE / health service and legal employers in Ireland (employer-set audio typing, no national exam) — verify your specification',
    sourceReference: 'Medical and legal secretary employers commonly expect audio typing 50-60+ WPM set by the employer; practice benchmark here is 50 WPM English copy typing at 95 percent accuracy over 5 minutes (audio practice planned later)',
    backspaceAllowed: true,
    backspaceSummary: 'Allowed in practice here; drug names, dates and euro figures must be exact, so train with high accuracy.',
    backspaceSource: 'site_standard',
    usesKdph: false,
    fullMistakeRule: 'Wrong, omitted or extra words count as mistake words deducted from gross words (practice evaluation).',
    halfMistakeRule: 'Capitalisation and punctuation slips count as half mistakes in this simulator (site standard); names, dates and figures count strictly in real medical and legal records.',
    mistakeRuleSource: 'site_standard',
    netWpmFormula: 'Net WPM = (Gross Words - Mistake Words) / Minutes; practice benchmark >= 50 WPM with accuracy >= 95 percent over 5 minutes.',
    netWpmSource: 'site_standard',
    qualifyingSummary: 'Employer-set audio typing commonly 50-60+ WPM; no national exam; verify your specification.',
    qualifyingSource: 'site_standard'
  }
};



export function getExamScoringRule(examId?: ExamId | 'general'): ExamScoringRuleSpec | null {
  if (!examId || examId === 'general') return null;
  return EXAM_SCORING_RULES[examId] || null;
}
