export type EfficiencyPaperKind = 'word' | 'excel';
export type EfficiencyPaperTier = 'free' | 'pro';
export type EfficiencyDifficulty = 'easy' | 'medium' | 'hard';
export type EfficiencyMode = 'practice' | 'exam';

export type WordFontFamily = 'Calibri' | 'Times New Roman' | 'Arial' | 'Georgia';
export type WordAlign = 'left' | 'center' | 'right' | 'justify';
export type WordTextTransform = 'none' | 'uppercase' | 'lowercase';
export type WordListStyle = 'none' | 'bullet';

export interface WordParagraphInit {
  id: string;
  label: string;
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: WordAlign;
  fontSize?: number;
  fontFamily?: WordFontFamily;
  lineSpacing?: number;
  textTransform?: WordTextTransform;
  highlight?: boolean;
  listStyle?: WordListStyle;
  indent?: boolean;
}

export type WordTaskCheck =
  | {
      type: 'paragraph_style';
      paragraphId: string;
      property:
        | 'bold'
        | 'italic'
        | 'underline'
        | 'align'
        | 'fontSize'
        | 'fontFamily'
        | 'lineSpacing'
        | 'textTransform'
        | 'highlight'
        | 'listStyle'
        | 'indent';
      expected: string | number | boolean;
      label?: string;
    }
  | {
      type: 'text_contains';
      paragraphId: string;
      expectedSubstring: string;
      caseSensitive?: boolean;
      label?: string;
    }
  | {
      type: 'text_not_contains';
      paragraphId: string;
      forbiddenSubstring: string;
      caseSensitive?: boolean;
      label?: string;
    }
  | {
      type: 'text_exact';
      paragraphId: string;
      expectedText: string;
      normalizeWhitespace?: boolean;
      label?: string;
    }
  | {
      type: 'all_paragraphs_not_contains';
      forbiddenSubstring: string;
      caseSensitive?: boolean;
      label?: string;
    }
  | {
      type: 'all_paragraphs_min_occurrences';
      expectedSubstring: string;
      minCount: number;
      caseSensitive?: boolean;
      label?: string;
    };

export interface WordTask {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  marks: number;
  checks: WordTaskCheck[];
}

export interface WordPaper {
  id: string;
  kind: 'word';
  paperNumber: number;
  title: string;
  subtitle: string;
  examTags: string[];
  tier: EfficiencyPaperTier;
  difficulty: EfficiencyDifficulty;
  durationMinutes: number;
  maxMarks: number;
  passThresholdPercent: number;
  initialParagraphs: WordParagraphInit[];
  tasks: WordTask[];
}

export type ExcelAlign = 'left' | 'center' | 'right';
export type ExcelNumberFormat = 'general' | 'currency' | 'percent' | 'number';

export interface ExcelCellInit {
  raw: string;
  readOnly?: boolean;
  bold?: boolean;
  italic?: boolean;
  align?: ExcelAlign;
  format?: ExcelNumberFormat;
  headerFill?: boolean;
}

export type ExcelTaskCheck =
  | {
      type: 'cell_value';
      cell: string;
      expected: string | number;
      tolerance?: number;
      caseSensitive?: boolean;
      label?: string;
    }
  | {
      type: 'cell_formula';
      cell: string;
      requiredFunctions?: string[];
      expectedValue: number | string;
      tolerance?: number;
      label?: string;
    }
  | {
      type: 'cell_style';
      cell: string;
      property: 'bold' | 'italic' | 'align' | 'format' | 'headerFill';
      expected: string | boolean;
      label?: string;
    };

export interface ExcelTask {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  marks: number;
  checks: ExcelTaskCheck[];
}

export interface ExcelPaper {
  id: string;
  kind: 'excel';
  paperNumber: number;
  title: string;
  subtitle: string;
  examTags: string[];
  tier: EfficiencyPaperTier;
  difficulty: EfficiencyDifficulty;
  durationMinutes: number;
  maxMarks: number;
  passThresholdPercent: number;
  columns: string[];
  rowCount: number;
  initialCells: Record<string, ExcelCellInit>;
  tasks: ExcelTask[];
}

export type EfficiencyPaper = WordPaper | ExcelPaper;

/**
 * Declarative MS Word Efficiency Papers.
 * Paper #1 is Free; Papers #2-#5 are designated for Pro (Coming Soon).
 * Add new papers by appending objects here—no simulator or grader edits needed.
 */
export const EFFICIENCY_WORD_PAPERS: WordPaper[] = [
  {
    id: 'word-01',
    kind: 'word',
    paperNumber: 1,
    title: 'Office Memorandum & Circular Formatting',
    subtitle: 'Heading typography, paragraph alignment, line spacing, find & replace, and bulleted action items.',
    examTags: ['Rajasthan HC', 'RSSB LDC', 'CPCT', 'State Clerk'],
    tier: 'free',
    difficulty: 'easy',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    initialParagraphs: [
      {
        id: 'p1',
        label: 'Heading',
        text: 'DIRECTORATE OF ADMINISTRATIVE REFORMS — OFFICE MEMORANDUM',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.15,
      },
      {
        id: 'p2',
        label: 'Reference Line',
        text: 'File No. DAR/2026/048 | Subject: Digital File Movement Guidelines',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.15,
      },
      {
        id: 'p3',
        label: 'Body Paragraph',
        text: 'All section officers are informed that the regional office will transition to paperless noting from the upcoming quarter. Every regional office desk must verify scanned annexures before forwarding files to the accounts branch.',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.0,
      },
      {
        id: 'p4',
        label: 'Compliance Note',
        text: 'Type the compliance deadline sentence here.',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.15,
      },
      {
        id: 'p5',
        label: 'Action Item 1',
        text: 'submit weekly pendency status every friday by 4:00 pm',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.15,
      },
      {
        id: 'p6',
        label: 'Action Item 2',
        text: 'maintain backup copies of approved orders in the shared archive',
        fontSize: 12,
        fontFamily: 'Calibri',
        align: 'left',
        lineSpacing: 1.15,
      },
    ],
    tasks: [
      {
        id: 'w1-t1',
        title: 'Format Document Heading',
        instruction: 'Select the Heading paragraph (P1): make it Bold, Center-aligned, and set Font Size to 16pt.',
        hint: 'Click on P1, then click Bold (B), Center Align, and choose 16pt from the Font Size selector.',
        marks: 9,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p1', property: 'bold', expected: true, label: 'Heading Bold' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'align', expected: 'center', label: 'Heading Centered' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontSize', expected: 16, label: 'Heading 16pt' },
        ],
      },
      {
        id: 'w1-t2',
        title: 'Style Reference Line',
        instruction: 'Select the Reference Line (P2): apply Italic, Underline, and Center alignment.',
        hint: 'Click P2 and enable Italic (I), Underline (U), and Center alignment.',
        marks: 8,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p2', property: 'italic', expected: true, label: 'Reference Italic' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'underline', expected: true, label: 'Reference Underlined' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'align', expected: 'center', label: 'Reference Centered' },
        ],
      },
      {
        id: 'w1-t3',
        title: 'Justify Body & Set Line Spacing',
        instruction: 'Select the Body Paragraph (P3): set Alignment to Justify, Line Spacing to 1.5, and enable Paragraph Indent.',
        hint: 'Click P3, select Justify, set Line Spacing to 1.5, and toggle Indent.',
        marks: 9,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p3', property: 'align', expected: 'justify', label: 'Body Justified' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'lineSpacing', expected: 1.5, label: 'Body 1.5 Line Spacing' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'indent', expected: true, label: 'Body Indented' },
        ],
      },
      {
        id: 'w1-t4',
        title: 'Find & Replace Across Document',
        instruction: 'Use Find & Replace to replace every occurrence of "regional office" with "district headquarters".',
        hint: 'Open the Find & Replace bar, type "regional office" in Find and "district headquarters" in Replace, then click Replace All.',
        marks: 8,
        checks: [
          { type: 'all_paragraphs_not_contains', forbiddenSubstring: 'regional office', caseSensitive: false, label: 'Removed "regional office"' },
          { type: 'all_paragraphs_min_occurrences', expectedSubstring: 'district headquarters', minCount: 2, caseSensitive: false, label: 'Replaced with "district headquarters"' },
        ],
      },
      {
        id: 'w1-t5',
        title: 'Type Compliance Sentence & Highlight',
        instruction: 'Replace P4 text with exactly: "Strict compliance is mandatory before 30 April 2026." and apply Highlight.',
        hint: 'Edit P4 with the exact text (watch capitalization and final period), then toggle the Highlight button.',
        marks: 8,
        checks: [
          {
            type: 'text_exact',
            paragraphId: 'p4',
            expectedText: 'Strict compliance is mandatory before 30 April 2026.',
            normalizeWhitespace: true,
            label: 'Exact compliance sentence typed',
          },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'highlight', expected: true, label: 'Compliance note highlighted' },
        ],
      },
      {
        id: 'w1-t6',
        title: 'Format Action Items as Uppercase Bullets',
        instruction: 'Convert both Action Item 1 (P5) and Action Item 2 (P6) into Bulleted List items and apply Uppercase formatting.',
        hint: 'Click P5 and toggle Bullet List + Uppercase; repeat the same on P6.',
        marks: 8,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p5', property: 'listStyle', expected: 'bullet', label: 'P5 Bulleted' },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'textTransform', expected: 'uppercase', label: 'P5 Uppercase' },
          { type: 'paragraph_style', paragraphId: 'p6', property: 'listStyle', expected: 'bullet', label: 'P6 Bulleted' },
          { type: 'paragraph_style', paragraphId: 'p6', property: 'textTransform', expected: 'uppercase', label: 'P6 Uppercase' },
        ],
      },
    ],
  },
  {
    id: 'word-02',
    kind: 'word',
    paperNumber: 2,
    title: 'High Court Cause List & Order Typography',
    subtitle: 'Legal serif font formatting, double spacing, centered cause title, and underlined operative order.',
    examTags: ['Rajasthan HC', 'High Court Clerk', 'Patna HC'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    initialParagraphs: [
      { id: 'p1', label: 'Court Heading', text: 'IN THE HIGH COURT OF JUDICATURE — CIVIL WRIT JURISDICTION', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p2', label: 'Case Number', text: 'Writ Petition No. 1420 of 2026 | Bench: Court Room 04', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p3', label: 'Order Body', text: 'Heard learned counsel for the petitioner and the state respondent. The interim stay granted earlier shall continue until the next date of hearing, and the petitioner shall file the rejoinder affidavit within two weeks.', fontSize: 12, fontFamily: 'Calibri', lineSpacing: 1.0 },
      { id: 'p4', label: 'Operative Direction', text: 'List this matter for final disposal on 18 May 2026.', fontSize: 12, fontFamily: 'Calibri' },
    ],
    tasks: [
      {
        id: 'w2-t1',
        title: 'Court Heading Serif & Size',
        instruction: 'Set P1 Font Family to Times New Roman, Size 16pt, Bold, and Center alignment.',
        hint: 'Select P1 and apply Times New Roman, 16pt, Bold, and Center.',
        marks: 14,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontFamily', expected: 'Times New Roman' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontSize', expected: 16 },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'align', expected: 'center' },
        ],
      },
      {
        id: 'w2-t2',
        title: 'Case Number Right Alignment',
        instruction: 'Align Case Number (P2) to Right and apply Italic.',
        hint: 'Click P2, then enable Right Align and Italic.',
        marks: 10,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p2', property: 'align', expected: 'right' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'italic', expected: true },
        ],
      },
      {
        id: 'w2-t3',
        title: 'Double-Spaced Justified Order',
        instruction: 'Format Order Body (P3) in Times New Roman, Justify alignment, Line Spacing 2.0, and Indented.',
        hint: 'Click P3, choose Times New Roman, Justify, 2.0 spacing, and Indent.',
        marks: 14,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p3', property: 'fontFamily', expected: 'Times New Roman' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'align', expected: 'justify' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'lineSpacing', expected: 2.0 },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'indent', expected: true },
        ],
      },
      {
        id: 'w2-t4',
        title: 'Emphasize Operative Direction',
        instruction: 'Apply Bold and Underline to P4 and replace "18 May 2026" with "25 May 2026".',
        hint: 'Format P4 with Bold + Underline, and update the hearing date.',
        marks: 12,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p4', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'underline', expected: true },
          { type: 'text_contains', paragraphId: 'p4', expectedSubstring: '25 May 2026', caseSensitive: true },
        ],
      },
    ],
  },
  {
    id: 'word-03',
    kind: 'word',
    paperNumber: 3,
    title: 'Departmental Meeting Minutes & Resolutions',
    subtitle: 'Standardize terminology, format resolution bullets, and align sign-off blocks.',
    examTags: ['RSSB LDC', 'State Secretariat', 'CPCT'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    initialParagraphs: [
      { id: 'p1', label: 'Title', text: 'Minutes of Quarterly Review Committee Meeting', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p2', label: 'Summary', text: 'The committee reviewed pending procurement files across all sub-divisions. Every sub-division must reconcile expenditure vouchers prior to audit.', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p3', label: 'Resolution 1', text: 'approve online tender verification workflow', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p4', label: 'Resolution 2', text: 'publish monthly vendor payment dashboard', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p5', label: 'Sign-off', text: 'Issued by: Joint Secretary (Finance)', fontSize: 12, fontFamily: 'Calibri' },
    ],
    tasks: [
      {
        id: 'w3-t1',
        title: 'Uppercase Centered Title',
        instruction: 'Format P1 with Arial font, 16pt, Bold, Uppercase, and Center alignment.',
        hint: 'Click P1 and apply Arial, 16pt, Bold, Uppercase, and Center.',
        marks: 14,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontFamily', expected: 'Arial' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontSize', expected: 16 },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'textTransform', expected: 'uppercase' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'align', expected: 'center' },
        ],
      },
      {
        id: 'w3-t2',
        title: 'Standardize Division Terminology',
        instruction: 'Replace "sub-division" with "district unit" across the entire document and justify P2 with 1.5 spacing.',
        hint: 'Use Find & Replace for "sub-division" -> "district unit", then justify P2 with 1.5 line spacing.',
        marks: 14,
        checks: [
          { type: 'all_paragraphs_not_contains', forbiddenSubstring: 'sub-division', caseSensitive: false },
          { type: 'all_paragraphs_min_occurrences', expectedSubstring: 'district unit', minCount: 2, caseSensitive: false },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'align', expected: 'justify' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'lineSpacing', expected: 1.5 },
        ],
      },
      {
        id: 'w3-t3',
        title: 'Bullet Both Resolutions',
        instruction: 'Make P3 and P4 Bulleted List items and apply Highlight to P3.',
        hint: 'Toggle Bullet List on P3 and P4, and Highlight on P3.',
        marks: 12,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p3', property: 'listStyle', expected: 'bullet' },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'listStyle', expected: 'bullet' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'highlight', expected: true },
        ],
      },
      {
        id: 'w3-t4',
        title: 'Right-Align Sign-off',
        instruction: 'Align P5 to Right, make it Bold and Italic.',
        hint: 'Click P5 and apply Right Align, Bold, and Italic.',
        marks: 10,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p5', property: 'align', expected: 'right' },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'italic', expected: true },
        ],
      },
    ],
  },
  {
    id: 'word-04',
    kind: 'word',
    paperNumber: 4,
    title: 'Recruitment Advertisement & Instruction Sheet',
    subtitle: 'Multi-level heading hierarchy, case conversion, highlight callouts, and exact notice typing.',
    examTags: ['State Clerk', 'University JOA', 'DSSSB'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    initialParagraphs: [
      { id: 'p1', label: 'Banner', text: 'public service recruitment board — advertisement no. 09/2026', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p2', label: 'Eligibility', text: 'Candidates must possess a recognized bachelor degree and valid computer proficiency certification before the closing date.', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p3', label: 'Important Date', text: 'Insert last date of online application here.', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p4', label: 'Helpdesk Note', text: 'NO OFFLINE APPLICATIONS SHALL BE ENTERTAINED BY THE BOARD.', fontSize: 12, fontFamily: 'Calibri' },
    ],
    tasks: [
      {
        id: 'w4-t1',
        title: 'Banner Hierarchy',
        instruction: 'Format P1 as 18pt, Bold, Uppercase, Center-aligned in Georgia font.',
        hint: 'Click P1 and apply Georgia, 18pt, Bold, Uppercase, Center.',
        marks: 14,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontFamily', expected: 'Georgia' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontSize', expected: 18 },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'textTransform', expected: 'uppercase' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'align', expected: 'center' },
        ],
      },
      {
        id: 'w4-t2',
        title: 'Eligibility Body Formatting',
        instruction: 'Set P2 to Justify, 1.5 line spacing, and Indented.',
        hint: 'Click P2 and enable Justify, 1.5 line spacing, and Indent.',
        marks: 12,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p2', property: 'align', expected: 'justify' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'lineSpacing', expected: 1.5 },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'indent', expected: true },
        ],
      },
      {
        id: 'w4-t3',
        title: 'Type & Highlight Closing Date',
        instruction: 'Replace P3 with exact text: "Closing date for online submission: 15 June 2026." and apply Bold + Highlight.',
        hint: 'Type the exact sentence into P3, then toggle Bold and Highlight.',
        marks: 14,
        checks: [
          { type: 'text_exact', paragraphId: 'p3', expectedText: 'Closing date for online submission: 15 June 2026.', normalizeWhitespace: true },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'highlight', expected: true },
        ],
      },
      {
        id: 'w4-t4',
        title: 'Convert Helpdesk Note to Lowercase & Underline',
        instruction: 'Apply Lowercase text transform and Underline to P4.',
        hint: 'Click P4 and toggle Lowercase and Underline.',
        marks: 10,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p4', property: 'textTransform', expected: 'lowercase' },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'underline', expected: true },
        ],
      },
    ],
  },
  {
    id: 'word-05',
    kind: 'word',
    paperNumber: 5,
    title: 'Annual Audit Report Executive Summary',
    subtitle: 'Comprehensive exam-grade document formatting with mixed typography, replacements, and structured lists.',
    examTags: ['Rajasthan HC', 'RSSB', 'Senior Clerk'],
    tier: 'pro',
    difficulty: 'hard',
    durationMinutes: 12,
    maxMarks: 50,
    passThresholdPercent: 60,
    initialParagraphs: [
      { id: 'p1', label: 'Report Header', text: 'Office of the Comptroller — Annual Audit Executive Summary', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p2', label: 'Audit Scope', text: 'The internal audit covered 24 treasury offices during FY 2025-26. Each treasury office submitted digital cashbooks for verification.', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p3', label: 'Key Finding 1', text: 'reconcile unadjusted advances within 30 days', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p4', label: 'Key Finding 2', text: 'digitize physical asset registers across departments', fontSize: 12, fontFamily: 'Calibri' },
      { id: 'p5', label: 'Certification', text: 'Type audit certification statement here.', fontSize: 12, fontFamily: 'Calibri' },
    ],
    tasks: [
      {
        id: 'w5-t1',
        title: 'Executive Report Header',
        instruction: 'Format P1 with Times New Roman, 16pt, Bold, Underline, Center alignment.',
        hint: 'Select P1 and apply Times New Roman, 16pt, Bold, Underline, Center.',
        marks: 12,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontFamily', expected: 'Times New Roman' },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'fontSize', expected: 16 },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'bold', expected: true },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'underline', expected: true },
          { type: 'paragraph_style', paragraphId: 'p1', property: 'align', expected: 'center' },
        ],
      },
      {
        id: 'w5-t2',
        title: 'Global Replacement & Paragraph Layout',
        instruction: 'Replace "treasury office" with "district treasury" throughout, and set P2 to Justify with 1.5 line spacing and Indent.',
        hint: 'Run Find & Replace first, then set P2 alignment to Justify, 1.5 spacing, and Indent.',
        marks: 14,
        checks: [
          { type: 'all_paragraphs_not_contains', forbiddenSubstring: 'treasury office', caseSensitive: false },
          { type: 'all_paragraphs_min_occurrences', expectedSubstring: 'district treasury', minCount: 2, caseSensitive: false },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'align', expected: 'justify' },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'lineSpacing', expected: 1.5 },
          { type: 'paragraph_style', paragraphId: 'p2', property: 'indent', expected: true },
        ],
      },
      {
        id: 'w5-t3',
        title: 'Structured Findings List',
        instruction: 'Format P3 and P4 as Bulleted Lists with Uppercase text transform and 1.5 line spacing.',
        hint: 'Apply Bullet List, Uppercase, and 1.5 line spacing to both P3 and P4.',
        marks: 12,
        checks: [
          { type: 'paragraph_style', paragraphId: 'p3', property: 'listStyle', expected: 'bullet' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'textTransform', expected: 'uppercase' },
          { type: 'paragraph_style', paragraphId: 'p3', property: 'lineSpacing', expected: 1.5 },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'listStyle', expected: 'bullet' },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'textTransform', expected: 'uppercase' },
          { type: 'paragraph_style', paragraphId: 'p4', property: 'lineSpacing', expected: 1.5 },
        ],
      },
      {
        id: 'w5-t4',
        title: 'Audit Certification Line',
        instruction: 'Replace P5 with: "Verified and approved by Chief Audit Officer." and apply Italic, Right Align, and Highlight.',
        hint: 'Type the exact certification sentence into P5, then toggle Italic, Right Align, and Highlight.',
        marks: 12,
        checks: [
          { type: 'text_exact', paragraphId: 'p5', expectedText: 'Verified and approved by Chief Audit Officer.', normalizeWhitespace: true },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'italic', expected: true },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'align', expected: 'right' },
          { type: 'paragraph_style', paragraphId: 'p5', property: 'highlight', expected: true },
        ],
      },
    ],
  },
];

/**
 * Declarative MS Excel Efficiency Papers.
 * Paper #1 is Free; Papers #2-#5 are designated for Pro (Coming Soon).
 * Add new papers by appending objects here—no simulator or grader edits needed.
 */
export const EFFICIENCY_EXCEL_PAPERS: ExcelPaper[] = [
  {
    id: 'excel-01',
    kind: 'excel',
    paperNumber: 1,
    title: 'Monthly Office Expense & Budget Sheet',
    subtitle: 'Data entry, row multiplication, SUM, AVERAGE, MAX formulas, and header/currency formatting.',
    examTags: ['Rajasthan HC', 'RSSB LDC', 'CPCT', 'State Clerk'],
    tier: 'free',
    difficulty: 'easy',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    columns: ['A', 'B', 'C', 'D', 'E'],
    rowCount: 10,
    initialCells: {
      A1: { raw: 'Item', readOnly: true },
      B1: { raw: 'Department', readOnly: true },
      C1: { raw: 'Quantity', readOnly: true },
      D1: { raw: 'Unit Cost (₹)', readOnly: true },
      E1: { raw: 'Total (₹)', readOnly: true },

      A2: { raw: 'A4 Paper Reams', readOnly: true },
      B2: { raw: 'Admin', readOnly: true },
      C2: { raw: '25', align: 'right' },
      D2: { raw: '240', align: 'right' },
      E2: { raw: '', align: 'right' },

      A3: { raw: 'Printer Toner', readOnly: true },
      B3: { raw: 'IT Cell', readOnly: true },
      C3: { raw: '4', align: 'right' },
      D3: { raw: '1850', align: 'right' },
      E3: { raw: '', align: 'right' },

      A4: { raw: 'Register Files', readOnly: true },
      B4: { raw: 'Accounts', readOnly: true },
      C4: { raw: '30', align: 'right' },
      D4: { raw: '120', align: 'right' },
      E4: { raw: '', align: 'right' },

      A5: { raw: 'Ballpoint Pens', readOnly: true },
      B5: { raw: 'Dispatch', readOnly: true },
      C5: { raw: '', align: 'right' },
      D5: { raw: '', align: 'right' },
      E5: { raw: '', align: 'right' },

      A6: { raw: 'Desk Folders', readOnly: true },
      B6: { raw: 'Registry', readOnly: true },
      C6: { raw: '20', align: 'right' },
      D6: { raw: '150', align: 'right' },
      E6: { raw: '', align: 'right' },

      A7: { raw: 'Grand Total', readOnly: true, bold: true },
      E7: { raw: '', align: 'right' },

      A8: { raw: 'Average Item Total', readOnly: true, bold: true },
      E8: { raw: '', align: 'right' },

      A9: { raw: 'Highest Item Total', readOnly: true, bold: true },
      E9: { raw: '', align: 'right' },
    },
    tasks: [
      {
        id: 'e1-t1',
        title: 'Enter Missing Dispatch Quantities',
        instruction: 'Enter Quantity 50 in cell C5 and Unit Cost 40 in cell D5.',
        hint: 'Click C5 and type 50, then click D5 and type 40.',
        marks: 8,
        checks: [
          { type: 'cell_value', cell: 'C5', expected: 50, label: 'C5 = 50' },
          { type: 'cell_value', cell: 'D5', expected: 40, label: 'D5 = 40' },
        ],
      },
      {
        id: 'e1-t2',
        title: 'Compute Row Totals with Formulas',
        instruction: 'In cells E2 to E6, write multiplication formulas (=C2*D2 through =C6*D6) to compute each item total.',
        hint: 'Click E2 and type =C2*D2, then repeat for E3 (=C3*D3), E4 (=C4*D4), E5 (=C5*D5), and E6 (=C6*D6).',
        marks: 12,
        checks: [
          { type: 'cell_formula', cell: 'E2', expectedValue: 6000, label: 'E2 formula = 6000' },
          { type: 'cell_formula', cell: 'E3', expectedValue: 7400, label: 'E3 formula = 7400' },
          { type: 'cell_formula', cell: 'E4', expectedValue: 3600, label: 'E4 formula = 3600' },
          { type: 'cell_formula', cell: 'E5', expectedValue: 2000, label: 'E5 formula = 2000' },
          { type: 'cell_formula', cell: 'E6', expectedValue: 3000, label: 'E6 formula = 3000' },
        ],
      },
      {
        id: 'e1-t3',
        title: 'Calculate Grand Total with SUM',
        instruction: 'In cell E7, compute the Grand Total of E2:E6 using =SUM(E2:E6).',
        hint: 'Select cell E7 and enter =SUM(E2:E6). Result should be 22000.',
        marks: 8,
        checks: [
          { type: 'cell_formula', cell: 'E7', requiredFunctions: ['SUM'], expectedValue: 22000, label: 'E7 =SUM(E2:E6)' },
        ],
      },
      {
        id: 'e1-t4',
        title: 'Calculate Average Expense',
        instruction: 'In cell E8, compute the average item total using =AVERAGE(E2:E6).',
        hint: 'Select cell E8 and enter =AVERAGE(E2:E6). Result should be 4400.',
        marks: 7,
        checks: [
          { type: 'cell_formula', cell: 'E8', requiredFunctions: ['AVERAGE', 'AVG'], expectedValue: 4400, label: 'E8 =AVERAGE(E2:E6)' },
        ],
      },
      {
        id: 'e1-t5',
        title: 'Find Highest Item Total',
        instruction: 'In cell E9, find the highest item total using =MAX(E2:E6).',
        hint: 'Select cell E9 and enter =MAX(E2:E6). Result should be 7400.',
        marks: 7,
        checks: [
          { type: 'cell_formula', cell: 'E9', requiredFunctions: ['MAX'], expectedValue: 7400, label: 'E9 =MAX(E2:E6)' },
        ],
      },
      {
        id: 'e1-t6',
        title: 'Format Header Row & Grand Total Currency',
        instruction: 'Make header cells A1, B1, C1, D1, E1 Bold with Header Fill, and apply Currency (₹) format + Bold to E7.',
        hint: 'Select each cell in A1:E1 and click Bold + Header Fill. Select E7 and click Bold + ₹ Currency.',
        marks: 8,
        checks: [
          { type: 'cell_style', cell: 'A1', property: 'bold', expected: true, label: 'A1 Bold' },
          { type: 'cell_style', cell: 'A1', property: 'headerFill', expected: true, label: 'A1 Header Fill' },
          { type: 'cell_style', cell: 'B1', property: 'bold', expected: true, label: 'B1 Bold' },
          { type: 'cell_style', cell: 'C1', property: 'bold', expected: true, label: 'C1 Bold' },
          { type: 'cell_style', cell: 'D1', property: 'bold', expected: true, label: 'D1 Bold' },
          { type: 'cell_style', cell: 'E1', property: 'bold', expected: true, label: 'E1 Bold' },
          { type: 'cell_style', cell: 'E1', property: 'headerFill', expected: true, label: 'E1 Header Fill' },
          { type: 'cell_style', cell: 'E7', property: 'format', expected: 'currency', label: 'E7 Currency format' },
          { type: 'cell_style', cell: 'E7', property: 'bold', expected: true, label: 'E7 Bold' },
        ],
      },
    ],
  },
  {
    id: 'excel-02',
    kind: 'excel',
    paperNumber: 2,
    title: 'Employee Payroll & DA/HRA Register',
    subtitle: 'Compute Dearness Allowance (50%), HRA (16%), Gross Salary, and Net Payable totals.',
    examTags: ['RSSB LDC', 'State Accounts', 'CPCT'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    columns: ['A', 'B', 'C', 'D', 'E'],
    rowCount: 8,
    initialCells: {
      A1: { raw: 'Employee', readOnly: true, bold: true, headerFill: true },
      B1: { raw: 'Basic Pay', readOnly: true, bold: true, headerFill: true },
      C1: { raw: 'DA (50%)', readOnly: true, bold: true, headerFill: true },
      D1: { raw: 'HRA (16%)', readOnly: true, bold: true, headerFill: true },
      E1: { raw: 'Gross Pay', readOnly: true, bold: true, headerFill: true },

      A2: { raw: 'R. Sharma', readOnly: true },
      B2: { raw: '30000', align: 'right' },
      A3: { raw: 'P. Verma', readOnly: true },
      B3: { raw: '35000', align: 'right' },
      A4: { raw: 'A. Nair', readOnly: true },
      B4: { raw: '40000', align: 'right' },
      A5: { raw: 'Total Payroll', readOnly: true, bold: true },
    },
    tasks: [
      {
        id: 'e2-t1',
        title: 'Calculate DA (50% of Basic)',
        instruction: 'In C2:C4, calculate DA as 50% of Basic Pay (=B2*0.5, =B3*0.5, =B4*0.5).',
        hint: 'Enter =B2*0.5 in C2 and follow the same pattern for C3 and C4.',
        marks: 14,
        checks: [
          { type: 'cell_formula', cell: 'C2', expectedValue: 15000 },
          { type: 'cell_formula', cell: 'C3', expectedValue: 17500 },
          { type: 'cell_formula', cell: 'C4', expectedValue: 20000 },
        ],
      },
      {
        id: 'e2-t2',
        title: 'Calculate HRA (16% of Basic)',
        instruction: 'In D2:D4, calculate HRA as 16% of Basic Pay (=B2*0.16, =B3*0.16, =B4*0.16).',
        hint: 'Enter =B2*0.16 in D2 and repeat for D3 and D4.',
        marks: 14,
        checks: [
          { type: 'cell_formula', cell: 'D2', expectedValue: 4800 },
          { type: 'cell_formula', cell: 'D3', expectedValue: 5600 },
          { type: 'cell_formula', cell: 'D4', expectedValue: 6400 },
        ],
      },
      {
        id: 'e2-t3',
        title: 'Calculate Gross Pay',
        instruction: 'In E2:E4, compute Gross Pay using =SUM(B2:D2) through =SUM(B4:D4).',
        hint: 'Enter =SUM(B2:D2) in E2, =SUM(B3:D3) in E3, and =SUM(B4:D4) in E4.',
        marks: 12,
        checks: [
          { type: 'cell_formula', cell: 'E2', requiredFunctions: ['SUM'], expectedValue: 49800 },
          { type: 'cell_formula', cell: 'E3', requiredFunctions: ['SUM'], expectedValue: 58100 },
          { type: 'cell_formula', cell: 'E4', requiredFunctions: ['SUM'], expectedValue: 66400 },
        ],
      },
      {
        id: 'e2-t4',
        title: 'Total Monthly Payroll & Currency Format',
        instruction: 'In E5, calculate total payroll using =SUM(E2:E4) and format E5 as Currency + Bold.',
        hint: 'Enter =SUM(E2:E4) in E5, then enable Bold and Currency format.',
        marks: 10,
        checks: [
          { type: 'cell_formula', cell: 'E5', requiredFunctions: ['SUM'], expectedValue: 174300 },
          { type: 'cell_style', cell: 'E5', property: 'format', expected: 'currency' },
          { type: 'cell_style', cell: 'E5', property: 'bold', expected: true },
        ],
      },
    ],
  },
  {
    id: 'excel-03',
    kind: 'excel',
    paperNumber: 3,
    title: 'Examination Marks Tabulation & Pass/Fail',
    subtitle: 'Compute student totals, average scores, and conditional IF formulas for Pass/Fail status.',
    examTags: ['Rajasthan HC', 'High Court', 'SSC Data Entry'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    columns: ['A', 'B', 'C', 'D', 'E', 'F'],
    rowCount: 8,
    initialCells: {
      A1: { raw: 'Candidate', readOnly: true, bold: true, headerFill: true },
      B1: { raw: 'English', readOnly: true, bold: true, headerFill: true },
      C1: { raw: 'Computer', readOnly: true, bold: true, headerFill: true },
      D1: { raw: 'Total', readOnly: true, bold: true, headerFill: true },
      E1: { raw: 'Average', readOnly: true, bold: true, headerFill: true },
      F1: { raw: 'Result', readOnly: true, bold: true, headerFill: true },

      A2: { raw: 'Ananya', readOnly: true },
      B2: { raw: '78', align: 'right' },
      C2: { raw: '84', align: 'right' },
      A3: { raw: 'Vikram', readOnly: true },
      B3: { raw: '42', align: 'right' },
      C3: { raw: '38', align: 'right' },
      A4: { raw: 'Meera', readOnly: true },
      B4: { raw: '66', align: 'right' },
      C4: { raw: '74', align: 'right' },
      A5: { raw: 'Class Highest', readOnly: true, bold: true },
    },
    tasks: [
      {
        id: 'e3-t1',
        title: 'Calculate Candidate Totals',
        instruction: 'In D2:D4, compute totals with =SUM(B2:C2), =SUM(B3:C3), and =SUM(B4:C4).',
        hint: 'Use =SUM(B2:C2) for D2 and repeat down to D4.',
        marks: 12,
        checks: [
          { type: 'cell_formula', cell: 'D2', requiredFunctions: ['SUM'], expectedValue: 162 },
          { type: 'cell_formula', cell: 'D3', requiredFunctions: ['SUM'], expectedValue: 80 },
          { type: 'cell_formula', cell: 'D4', requiredFunctions: ['SUM'], expectedValue: 140 },
        ],
      },
      {
        id: 'e3-t2',
        title: 'Calculate Candidate Averages',
        instruction: 'In E2:E4, compute averages using =AVERAGE(B2:C2) through =AVERAGE(B4:C4).',
        hint: 'Use =AVERAGE(B2:C2) in E2, etc.',
        marks: 12,
        checks: [
          { type: 'cell_formula', cell: 'E2', requiredFunctions: ['AVERAGE', 'AVG'], expectedValue: 81 },
          { type: 'cell_formula', cell: 'E3', requiredFunctions: ['AVERAGE', 'AVG'], expectedValue: 40 },
          { type: 'cell_formula', cell: 'E4', requiredFunctions: ['AVERAGE', 'AVG'], expectedValue: 70 },
        ],
      },
      {
        id: 'e3-t3',
        title: 'Assign Pass/Fail Using IF Formula',
        instruction: 'In F2:F4, write =IF(E2>=50,"PASS","FAIL") (and for rows 3 and 4).',
        hint: 'Type =IF(E2>=50,"PASS","FAIL") in F2 and update the row number for F3 and F4.',
        marks: 18,
        checks: [
          { type: 'cell_formula', cell: 'F2', requiredFunctions: ['IF'], expectedValue: 'PASS' },
          { type: 'cell_formula', cell: 'F3', requiredFunctions: ['IF'], expectedValue: 'FAIL' },
          { type: 'cell_formula', cell: 'F4', requiredFunctions: ['IF'], expectedValue: 'PASS' },
        ],
      },
      {
        id: 'e3-t4',
        title: 'Find Class Highest Total',
        instruction: 'In D5, find the highest total score using =MAX(D2:D4).',
        hint: 'Enter =MAX(D2:D4) in D5.',
        marks: 8,
        checks: [
          { type: 'cell_formula', cell: 'D5', requiredFunctions: ['MAX'], expectedValue: 162 },
        ],
      },
    ],
  },
  {
    id: 'excel-04',
    kind: 'excel',
    paperNumber: 4,
    title: 'District Store Inventory & 18% GST Valuation',
    subtitle: 'Calculate taxable value, 18% GST, gross invoice total, and summary aggregates.',
    examTags: ['State Clerk', 'CPCT', 'Accountant'],
    tier: 'pro',
    difficulty: 'medium',
    durationMinutes: 10,
    maxMarks: 50,
    passThresholdPercent: 60,
    columns: ['A', 'B', 'C', 'D', 'E', 'F'],
    rowCount: 8,
    initialCells: {
      A1: { raw: 'Equipment', readOnly: true, bold: true, headerFill: true },
      B1: { raw: 'Units', readOnly: true, bold: true, headerFill: true },
      C1: { raw: 'Rate', readOnly: true, bold: true, headerFill: true },
      D1: { raw: 'Taxable', readOnly: true, bold: true, headerFill: true },
      E1: { raw: 'GST 18%', readOnly: true, bold: true, headerFill: true },
      F1: { raw: 'Invoice Total', readOnly: true, bold: true, headerFill: true },

      A2: { raw: 'Desktop UPS', readOnly: true },
      B2: { raw: '10', align: 'right' },
      C2: { raw: '2500', align: 'right' },
      A3: { raw: 'USB Keyboards', readOnly: true },
      B3: { raw: '20', align: 'right' },
      C3: { raw: '500', align: 'right' },
      A4: { raw: 'Barcode Scanner', readOnly: true },
      B4: { raw: '5', align: 'right' },
      C4: { raw: '3000', align: 'right' },
      A5: { raw: 'Grand Invoice', readOnly: true, bold: true },
    },
    tasks: [
      {
        id: 'e4-t1',
        title: 'Compute Taxable Amount',
        instruction: 'In D2:D4, multiply Units by Rate (=B2*C2 through =B4*C4).',
        hint: 'Enter =B2*C2 in D2, =B3*C3 in D3, and =B4*C4 in D4.',
        marks: 12,
        checks: [
          { type: 'cell_formula', cell: 'D2', expectedValue: 25000 },
          { type: 'cell_formula', cell: 'D3', expectedValue: 10000 },
          { type: 'cell_formula', cell: 'D4', expectedValue: 15000 },
        ],
      },
      {
        id: 'e4-t2',
        title: 'Compute 18% GST',
        instruction: 'In E2:E4, calculate 18% GST on Taxable amount (=D2*0.18 through =D4*0.18).',
        hint: 'Enter =D2*0.18 in E2 and repeat for E3 and E4.',
        marks: 14,
        checks: [
          { type: 'cell_formula', cell: 'E2', expectedValue: 4500 },
          { type: 'cell_formula', cell: 'E3', expectedValue: 1800 },
          { type: 'cell_formula', cell: 'E4', expectedValue: 2700 },
        ],
      },
      {
        id: 'e4-t3',
        title: 'Compute Gross Invoice Per Row',
        instruction: 'In F2:F4, add Taxable + GST (=D2+E2 through =D4+E4).',
        hint: 'Enter =D2+E2 in F2 and repeat for F3 and F4.',
        marks: 14,
        checks: [
          { type: 'cell_formula', cell: 'F2', expectedValue: 29500 },
          { type: 'cell_formula', cell: 'F3', expectedValue: 11800 },
          { type: 'cell_formula', cell: 'F4', expectedValue: 17700 },
        ],
      },
      {
        id: 'e4-t4',
        title: 'Grand Invoice SUM & Formatting',
        instruction: 'In F5, calculate =SUM(F2:F4) and apply Currency (₹) + Bold formatting.',
        hint: 'Enter =SUM(F2:F4) in F5, then click Bold and Currency.',
        marks: 10,
        checks: [
          { type: 'cell_formula', cell: 'F5', requiredFunctions: ['SUM'], expectedValue: 59000 },
          { type: 'cell_style', cell: 'F5', property: 'format', expected: 'currency' },
          { type: 'cell_style', cell: 'F5', property: 'bold', expected: true },
        ],
      },
    ],
  },
  {
    id: 'excel-05',
    kind: 'excel',
    paperNumber: 5,
    title: 'Quarterly Revenue Target Achievement',
    subtitle: 'Achievement percentage ratios, COUNT/MIN/MAX analytics, and conditional status classification.',
    examTags: ['Rajasthan HC', 'RSSB', 'Senior Clerk'],
    tier: 'pro',
    difficulty: 'hard',
    durationMinutes: 12,
    maxMarks: 50,
    passThresholdPercent: 60,
    columns: ['A', 'B', 'C', 'D', 'E'],
    rowCount: 9,
    initialCells: {
      A1: { raw: 'Zone', readOnly: true, bold: true, headerFill: true },
      B1: { raw: 'Target', readOnly: true, bold: true, headerFill: true },
      C1: { raw: 'Achieved', readOnly: true, bold: true, headerFill: true },
      D1: { raw: 'Achievement %', readOnly: true, bold: true, headerFill: true },
      E1: { raw: 'Status', readOnly: true, bold: true, headerFill: true },

      A2: { raw: 'North', readOnly: true },
      B2: { raw: '50000', align: 'right' },
      C2: { raw: '55000', align: 'right' },
      A3: { raw: 'South', readOnly: true },
      B3: { raw: '40000', align: 'right' },
      C3: { raw: '36000', align: 'right' },
      A4: { raw: 'East', readOnly: true },
      B4: { raw: '60000', align: 'right' },
      C4: { raw: '60000', align: 'right' },
      A5: { raw: 'West', readOnly: true },
      B5: { raw: '50000', align: 'right' },
      C5: { raw: '45000', align: 'right' },

      A6: { raw: 'Zones Count', readOnly: true, bold: true },
      A7: { raw: 'Lowest Achieved', readOnly: true, bold: true },
    },
    tasks: [
      {
        id: 'e5-t1',
        title: 'Calculate Achievement Ratio & Percent Format',
        instruction: 'In D2:D5, calculate =C2/B2 through =C5/B5 and format D2:D5 as Percent (%).',
        hint: 'Enter =C2/B2 in D2 (result 1.1 -> 110% when Percent format is applied).',
        marks: 16,
        checks: [
          { type: 'cell_formula', cell: 'D2', expectedValue: 1.1, tolerance: 0.005 },
          { type: 'cell_formula', cell: 'D3', expectedValue: 0.9, tolerance: 0.005 },
          { type: 'cell_formula', cell: 'D4', expectedValue: 1.0, tolerance: 0.005 },
          { type: 'cell_formula', cell: 'D5', expectedValue: 0.9, tolerance: 0.005 },
          { type: 'cell_style', cell: 'D2', property: 'format', expected: 'percent' },
          { type: 'cell_style', cell: 'D3', property: 'format', expected: 'percent' },
          { type: 'cell_style', cell: 'D4', property: 'format', expected: 'percent' },
          { type: 'cell_style', cell: 'D5', property: 'format', expected: 'percent' },
        ],
      },
      {
        id: 'e5-t2',
        title: 'Classify Target Status with IF',
        instruction: 'In E2:E5, write =IF(C2>=B2,"MET","SHORT") (and matching rows 3–5).',
        hint: 'Enter =IF(C2>=B2,"MET","SHORT") in E2 and update row numbers for E3:E5.',
        marks: 18,
        checks: [
          { type: 'cell_formula', cell: 'E2', requiredFunctions: ['IF'], expectedValue: 'MET' },
          { type: 'cell_formula', cell: 'E3', requiredFunctions: ['IF'], expectedValue: 'SHORT' },
          { type: 'cell_formula', cell: 'E4', requiredFunctions: ['IF'], expectedValue: 'MET' },
          { type: 'cell_formula', cell: 'E5', requiredFunctions: ['IF'], expectedValue: 'SHORT' },
        ],
      },
      {
        id: 'e5-t3',
        title: 'Count Active Zones',
        instruction: 'In C6, count numeric entries in C2:C5 using =COUNT(C2:C5).',
        hint: 'Enter =COUNT(C2:C5) in C6.',
        marks: 8,
        checks: [
          { type: 'cell_formula', cell: 'C6', requiredFunctions: ['COUNT'], expectedValue: 4 },
        ],
      },
      {
        id: 'e5-t4',
        title: 'Find Lowest Achieved Revenue',
        instruction: 'In C7, find the lowest achieved revenue using =MIN(C2:C5).',
        hint: 'Enter =MIN(C2:C5) in C7.',
        marks: 8,
        checks: [
          { type: 'cell_formula', cell: 'C7', requiredFunctions: ['MIN'], expectedValue: 36000 },
        ],
      },
    ],
  },
];

export const ALL_EFFICIENCY_PAPERS: EfficiencyPaper[] = [
  ...EFFICIENCY_WORD_PAPERS,
  ...EFFICIENCY_EXCEL_PAPERS,
];

export function getEfficiencyPaperById(id: string): EfficiencyPaper | undefined {
  return ALL_EFFICIENCY_PAPERS.find((p) => p.id === id);
}
