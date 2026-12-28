import {
  ExcelAlign,
  ExcelCellInit,
  ExcelNumberFormat,
  ExcelPaper,
  ExcelTaskCheck,
  WordAlign,
  WordFontFamily,
  WordListStyle,
  WordPaper,
  WordParagraphInit,
  WordTaskCheck,
  WordTextTransform,
} from '../data/efficiencyPapers';

export interface WordParagraphState {
  id: string;
  label: string;
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: WordAlign;
  fontSize: number;
  fontFamily: WordFontFamily;
  lineSpacing: number;
  textTransform: WordTextTransform;
  highlight: boolean;
  listStyle: WordListStyle;
  indent: boolean;
}

export interface ExcelCellState {
  raw: string;
  readOnly: boolean;
  bold: boolean;
  italic: boolean;
  align: ExcelAlign;
  format: ExcelNumberFormat;
  headerFill: boolean;
}

export interface EfficiencyTaskEvaluation {
  taskId: string;
  title: string;
  instruction: string;
  earnedMarks: number;
  maxMarks: number;
  status: 'passed' | 'partial' | 'failed';
  passedChecks: number;
  totalChecks: number;
  feedback: string;
}

export interface EfficiencyEvaluationResult {
  paperId: string;
  paperTitle: string;
  kind: 'word' | 'excel';
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  passed: boolean;
  passThresholdPercent: number;
  taskResults: EfficiencyTaskEvaluation[];
}

export function createInitialWordState(paragraphs: WordParagraphInit[]): WordParagraphState[] {
  return paragraphs.map((p) => ({
    id: p.id,
    label: p.label,
    text: p.text,
    bold: Boolean(p.bold),
    italic: Boolean(p.italic),
    underline: Boolean(p.underline),
    align: p.align ?? 'left',
    fontSize: p.fontSize ?? 12,
    fontFamily: p.fontFamily ?? 'Calibri',
    lineSpacing: p.lineSpacing ?? 1.15,
    textTransform: p.textTransform ?? 'none',
    highlight: Boolean(p.highlight),
    listStyle: p.listStyle ?? 'none',
    indent: Boolean(p.indent),
  }));
}

export interface WordReplaceAllResult {
  paragraphs: WordParagraphState[];
  replacementCount: number;
  notice: string;
}

/**
 * Case-insensitive literal Find & Replace across all Word paragraphs.
 * The count and notice are computed synchronously from the current
 * paragraphs (never inside a React state updater, which runs later and
 * would leave the notice reading a stale count of 0).
 */
export function replaceAllInWordParagraphs(
  paragraphs: WordParagraphState[],
  findText: string,
  replaceText: string
): WordReplaceAllResult {
  const needle = findText.trim();
  if (!needle) {
    return { paragraphs, replacementCount: 0, notice: '' };
  }
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'gi');
  let replacementCount = 0;
  const nextParagraphs = paragraphs.map((paragraph) => {
    const matches = paragraph.text.match(regex);
    if (!matches) return paragraph;
    replacementCount += matches.length;
    // Function replacer keeps `$&`-style sequences in replaceText literal.
    return { ...paragraph, text: paragraph.text.replace(regex, () => replaceText) };
  });
  const notice =
    replacementCount > 0
      ? `Replaced ${replacementCount} occurrence${replacementCount === 1 ? '' : 's'}.`
      : `No matches found for "${needle}".`;
  return { paragraphs: nextParagraphs, replacementCount, notice };
}

export function createInitialExcelState(paper: ExcelPaper): Record<string, ExcelCellState> {
  const grid: Record<string, ExcelCellState> = {};
  for (let row = 1; row <= paper.rowCount; row++) {
    for (const col of paper.columns) {
      const ref = `${col}${row}`;
      const init: ExcelCellInit | undefined = paper.initialCells[ref];
      grid[ref] = {
        raw: init?.raw ?? '',
        readOnly: Boolean(init?.readOnly),
        bold: Boolean(init?.bold),
        italic: Boolean(init?.italic),
        align: init?.align ?? 'left',
        format: init?.format ?? 'general',
        headerFill: Boolean(init?.headerFill),
      };
    }
  }
  return grid;
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function countOccurrences(haystack: string, needle: string, caseSensitive: boolean): number {
  if (!needle) return 0;
  const src = caseSensitive ? haystack : haystack.toLowerCase();
  const target = caseSensitive ? needle : needle.toLowerCase();
  let count = 0;
  let idx = 0;
  while ((idx = src.indexOf(target, idx)) !== -1) {
    count++;
    idx += target.length;
  }
  return count;
}

function evaluateWordCheck(
  check: WordTaskCheck,
  paragraphs: WordParagraphState[]
): { passed: boolean; message: string } {
  if (check.type === 'paragraph_style') {
    const p = paragraphs.find((item) => item.id === check.paragraphId);
    if (!p) return { passed: false, message: `Paragraph ${check.paragraphId} missing.` };
    const actual = p[check.property];
    const passed = actual === check.expected;
    const label = check.label || `${p.label} ${check.property}`;
    return {
      passed,
      message: passed ? `${label} verified` : `${label}: expected ${String(check.expected)}, got ${String(actual)}`,
    };
  }

  if (check.type === 'text_contains') {
    const p = paragraphs.find((item) => item.id === check.paragraphId);
    if (!p) return { passed: false, message: `Paragraph ${check.paragraphId} missing.` };
    const hay = check.caseSensitive ? p.text : p.text.toLowerCase();
    const needle = check.caseSensitive ? check.expectedSubstring : check.expectedSubstring.toLowerCase();
    const passed = hay.includes(needle);
    return {
      passed,
      message: passed
        ? check.label || `Contains "${check.expectedSubstring}"`
        : `Missing expected text "${check.expectedSubstring}" in ${p.label}`,
    };
  }

  if (check.type === 'text_not_contains') {
    const p = paragraphs.find((item) => item.id === check.paragraphId);
    if (!p) return { passed: false, message: `Paragraph ${check.paragraphId} missing.` };
    const hay = check.caseSensitive ? p.text : p.text.toLowerCase();
    const needle = check.caseSensitive ? check.forbiddenSubstring : check.forbiddenSubstring.toLowerCase();
    const passed = !hay.includes(needle);
    return {
      passed,
      message: passed
        ? check.label || `Removed "${check.forbiddenSubstring}"`
        : `"${check.forbiddenSubstring}" still appears in ${p.label}`,
    };
  }

  if (check.type === 'text_exact') {
    const p = paragraphs.find((item) => item.id === check.paragraphId);
    if (!p) return { passed: false, message: `Paragraph ${check.paragraphId} missing.` };
    const actual = check.normalizeWhitespace ? normalizeText(p.text) : p.text.trim();
    const expected = check.normalizeWhitespace ? normalizeText(check.expectedText) : check.expectedText.trim();
    const passed = actual === expected;
    return {
      passed,
      message: passed
        ? check.label || 'Exact text matched'
        : `${p.label} text does not match the required sentence exactly`,
    };
  }

  if (check.type === 'all_paragraphs_not_contains') {
    const total = paragraphs.reduce(
      (sum, p) => sum + countOccurrences(p.text, check.forbiddenSubstring, Boolean(check.caseSensitive)),
      0
    );
    const passed = total === 0;
    return {
      passed,
      message: passed
        ? check.label || `No "${check.forbiddenSubstring}" remaining`
        : `"${check.forbiddenSubstring}" still occurs ${total} time(s)`,
    };
  }

  if (check.type === 'all_paragraphs_min_occurrences') {
    const total = paragraphs.reduce(
      (sum, p) => sum + countOccurrences(p.text, check.expectedSubstring, Boolean(check.caseSensitive)),
      0
    );
    const passed = total >= check.minCount;
    return {
      passed,
      message: passed
        ? check.label || `Found "${check.expectedSubstring}" (${total}x)`
        : `Expected "${check.expectedSubstring}" at least ${check.minCount}x (found ${total}x)`,
    };
  }

  return { passed: false, message: 'Unsupported check' };
}

export function evaluateWordPaper(
  paper: WordPaper,
  paragraphs: WordParagraphState[]
): EfficiencyEvaluationResult {
  const taskResults: EfficiencyTaskEvaluation[] = paper.tasks.map((task) => {
    const outcomes = task.checks.map((c) => evaluateWordCheck(c, paragraphs));
    const passedChecks = outcomes.filter((o) => o.passed).length;
    const totalChecks = outcomes.length;
    const earnedMarks =
      totalChecks === 0
        ? 0
        : passedChecks === totalChecks
          ? task.marks
          : Math.round((task.marks * passedChecks) / totalChecks);

    const status: 'passed' | 'partial' | 'failed' =
      passedChecks === totalChecks ? 'passed' : passedChecks > 0 ? 'partial' : 'failed';

    const failedMessages = outcomes.filter((o) => !o.passed).map((o) => o.message);
    const feedback =
      status === 'passed'
        ? 'All requirements verified.'
        : failedMessages.slice(0, 2).join(' • ');

    return {
      taskId: task.id,
      title: task.title,
      instruction: task.instruction,
      earnedMarks,
      maxMarks: task.marks,
      status,
      passedChecks,
      totalChecks,
      feedback,
    };
  });

  const totalMarks = taskResults.reduce((sum, t) => sum + t.earnedMarks, 0);
  const maxMarks = paper.maxMarks;
  const percentage = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0;

  return {
    paperId: paper.id,
    paperTitle: paper.title,
    kind: 'word',
    totalMarks,
    maxMarks,
    percentage,
    passed: percentage >= paper.passThresholdPercent,
    passThresholdPercent: paper.passThresholdPercent,
    taskResults,
  };
}

// ---------------------------------------------------------------------------
// Deterministic Safe Excel Formula Engine (no eval / no new Function)
// ---------------------------------------------------------------------------

export type ComputedCellValue = number | string;

export interface EvaluatedCell {
  value: ComputedCellValue;
  error?: string;
}

function colToIndex(col: string): number {
  let num = 0;
  const upper = col.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    num = num * 26 + (upper.charCodeAt(i) - 64);
  }
  return num;
}

function indexToCol(index: number): string {
  let n = index;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function expandRange(rangeExpr: string): string[] {
  const match = rangeExpr.trim().toUpperCase().match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/);
  if (!match) return [];
  const startCol = colToIndex(match[1]);
  const startRow = parseInt(match[2], 10);
  const endCol = colToIndex(match[3]);
  const endRow = parseInt(match[4], 10);

  const cMin = Math.min(startCol, endCol);
  const cMax = Math.max(startCol, endCol);
  const rMin = Math.min(startRow, endRow);
  const rMax = Math.max(startRow, endRow);

  const refs: string[] = [];
  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      refs.push(`${indexToCol(c)}${r}`);
    }
  }
  return refs;
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inQuotes = false;

  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
      continue;
    }
    if (!inQuotes) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        args.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim().length > 0 || args.length > 0) {
    args.push(current.trim());
  }
  return args;
}

function toNumeric(val: ComputedCellValue): number | null {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : null;
  }
  const trimmed = val.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
}

function evaluateArithmeticExpression(
  expr: string,
  resolveCell: (ref: string) => ComputedCellValue
): ComputedCellValue {
  const trimmed = expr.trim();
  if (!trimmed) return '';

  // Quoted string literal
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    const inner = trimmed.slice(1, -1);
    if (!inner.includes('"')) return inner;
  }

  // Handle top-level comparison operators for IF conditions
  const compOps = ['>=', '<=', '!=', '<>', '=', '>', '<'] as const;
  let depth = 0;
  let inQuotes = false;
  for (const op of compOps) {
    depth = 0;
    inQuotes = false;
    for (let i = 0; i <= trimmed.length - op.length; i++) {
      const ch = trimmed[i];
      if (ch === '"') inQuotes = !inQuotes;
      if (inQuotes) continue;
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (depth === 0 && trimmed.slice(i, i + op.length) === op) {
        // Avoid splitting on '=' that is part of '>=' or '<=' or '!='
        if (op === '=' && i > 0 && ['>', '<', '!'].includes(trimmed[i - 1])) continue;
        if (op === '>' && trimmed[i + 1] === '=') continue;
        if (op === '<' && (trimmed[i + 1] === '=' || trimmed[i + 1] === '>')) continue;

        const left = evaluateFormulaExpr(trimmed.slice(0, i), resolveCell);
        const right = evaluateFormulaExpr(trimmed.slice(i + op.length), resolveCell);
        const ln = toNumeric(left);
        const rn = toNumeric(right);
        const bothNum = ln !== null && rn !== null;
        if (op === '>=') return bothNum ? (ln >= rn ? 1 : 0) : 0;
        if (op === '<=') return bothNum ? (ln <= rn ? 1 : 0) : 0;
        if (op === '>') return bothNum ? (ln > rn ? 1 : 0) : 0;
        if (op === '<') return bothNum ? (ln < rn ? 1 : 0) : 0;
        if (op === '=') {
          return bothNum
            ? Math.abs(ln - rn) < 1e-9
              ? 1
              : 0
            : String(left).toUpperCase() === String(right).toUpperCase()
              ? 1
              : 0;
        }
        if (op === '!=' || op === '<>') {
          return bothNum
            ? Math.abs(ln - rn) >= 1e-9
              ? 1
              : 0
            : String(left).toUpperCase() !== String(right).toUpperCase()
              ? 1
              : 0;
        }
      }
    }
  }

  // Recursive descent arithmetic parser (+, -, *, /, unary -, parentheses, cell refs, functions)
  let pos = 0;
  const src = trimmed;

  const skipSpaces = () => {
    while (pos < src.length && /\s/.test(src[pos])) pos++;
  };

  const parseExpression = (): number => {
    let val = parseTerm();
    while (true) {
      skipSpaces();
      if (pos < src.length && (src[pos] === '+' || src[pos] === '-')) {
        const op = src[pos++];
        const right = parseTerm();
        val = op === '+' ? val + right : val - right;
      } else {
        break;
      }
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (true) {
      skipSpaces();
      if (pos < src.length && (src[pos] === '*' || src[pos] === '/')) {
        const op = src[pos++];
        const right = parseFactor();
        if (op === '/') {
          if (right === 0) throw new Error('#DIV/0!');
          val = val / right;
        } else {
          val = val * right;
        }
      } else {
        break;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    skipSpaces();
    if (pos >= src.length) throw new Error('#VALUE!');

    if (src[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (src[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (src[pos] === '(') {
      pos++;
      const val = parseExpression();
      skipSpaces();
      if (src[pos] !== ')') throw new Error('#SYNTAX!');
      pos++;
      return val;
    }

    // Number literal
    const numMatch = src.slice(pos).match(/^\d+(?:\.\d+)?/);
    if (numMatch) {
      pos += numMatch[0].length;
      return Number(numMatch[0]);
    }

    // Identifier: either Function call FUNC(...) or Cell reference A1
    const identMatch = src.slice(pos).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (identMatch) {
      const ident = identMatch[0].toUpperCase();
      pos += identMatch[0].length;
      skipSpaces();

      if (src[pos] === '(') {
        // Capture balanced parenthesized args
        let depthCount = 0;
        let inQ = false;
        const startArgs = pos + 1;
        let endArgs = -1;
        for (let i = pos; i < src.length; i++) {
          const c = src[i];
          if (c === '"') inQ = !inQ;
          if (!inQ) {
            if (c === '(') depthCount++;
            else if (c === ')') {
              depthCount--;
              if (depthCount === 0) {
                endArgs = i;
                break;
              }
            }
          }
        }
        if (endArgs === -1) throw new Error('#SYNTAX!');
        const rawArgs = src.slice(startArgs, endArgs);
        pos = endArgs + 1;
        const fnVal = evaluateFunctionCall(ident, rawArgs, resolveCell);
        const fnNum = toNumeric(fnVal);
        if (fnNum === null) throw new Error('#VALUE!');
        return fnNum;
      }

      if (/^[A-Z]+\d+$/.test(ident)) {
        const cellVal = resolveCell(ident);
        const num = toNumeric(cellVal);
        return num ?? 0;
      }

      throw new Error('#NAME?');
    }

    throw new Error('#VALUE!');
  };

  const result = parseExpression();
  skipSpaces();
  if (pos < src.length) throw new Error('#SYNTAX!');
  return result;
}

function collectNumericArgs(
  rawArgs: string,
  resolveCell: (ref: string) => ComputedCellValue
): number[] {
  const args = splitTopLevelArgs(rawArgs);
  const nums: number[] = [];

  for (const arg of args) {
    if (!arg) continue;
    if (/^[A-Za-z]+\d+:[A-Za-z]+\d+$/.test(arg.trim())) {
      const refs = expandRange(arg);
      for (const ref of refs) {
        const num = toNumeric(resolveCell(ref));
        if (num !== null) nums.push(num);
      }
    } else {
      const val = evaluateFormulaExpr(arg, resolveCell);
      const num = toNumeric(val);
      if (num !== null) nums.push(num);
    }
  }
  return nums;
}

function evaluateFunctionCall(
  fnName: string,
  rawArgs: string,
  resolveCell: (ref: string) => ComputedCellValue
): ComputedCellValue {
  const upper = fnName.toUpperCase();

  if (upper === 'SUM') {
    const nums = collectNumericArgs(rawArgs, resolveCell);
    return nums.reduce((acc, n) => acc + n, 0);
  }
  if (upper === 'AVERAGE' || upper === 'AVG') {
    const nums = collectNumericArgs(rawArgs, resolveCell);
    if (nums.length === 0) return 0;
    return nums.reduce((acc, n) => acc + n, 0) / nums.length;
  }
  if (upper === 'MIN') {
    const nums = collectNumericArgs(rawArgs, resolveCell);
    if (nums.length === 0) return 0;
    return Math.min(...nums);
  }
  if (upper === 'MAX') {
    const nums = collectNumericArgs(rawArgs, resolveCell);
    if (nums.length === 0) return 0;
    return Math.max(...nums);
  }
  if (upper === 'COUNT') {
    const nums = collectNumericArgs(rawArgs, resolveCell);
    return nums.length;
  }
  if (upper === 'ROUND') {
    const args = splitTopLevelArgs(rawArgs);
    const val = toNumeric(evaluateFormulaExpr(args[0] ?? '0', resolveCell)) ?? 0;
    const digits = Math.max(0, Math.round(toNumeric(evaluateFormulaExpr(args[1] ?? '0', resolveCell)) ?? 0));
    const factor = Math.pow(10, digits);
    return Math.round(val * factor) / factor;
  }
  if (upper === 'IF') {
    const args = splitTopLevelArgs(rawArgs);
    if (args.length < 2) throw new Error('#VALUE!');
    const condVal = evaluateFormulaExpr(args[0], resolveCell);
    const condNum = toNumeric(condVal);
    const isTruthy = condNum !== null ? condNum !== 0 : Boolean(String(condVal).trim());
    const branch = isTruthy ? args[1] : (args[2] ?? '""');
    return evaluateFormulaExpr(branch, resolveCell);
  }

  throw new Error('#NAME?');
}

function evaluateFormulaExpr(
  expr: string,
  resolveCell: (ref: string) => ComputedCellValue
): ComputedCellValue {
  const trimmed = expr.trim();
  if (!trimmed) return '';

  // Direct top-level function call (supports string-returning functions like IF(...,"PASS","FAIL"))
  const topFnMatch = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\(([\s\S]*)\)$/);
  if (topFnMatch) {
    // Ensure the opening '(' closes at the very end of trimmed
    const openIdx = trimmed.indexOf('(');
    let depth = 0;
    let inQ = false;
    let closesAtEnd = true;
    for (let i = openIdx; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === '"') inQ = !inQ;
      if (!inQ) {
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0 && i < trimmed.length - 1) {
            closesAtEnd = false;
            break;
          }
        }
      }
    }
    if (closesAtEnd && depth === 0) {
      return evaluateFunctionCall(topFnMatch[1], topFnMatch[2], resolveCell);
    }
  }

  return evaluateArithmeticExpression(trimmed, resolveCell);
}

export function evaluateExcelSheet(
  cells: Record<string, ExcelCellState>
): Record<string, EvaluatedCell> {
  const cache: Record<string, EvaluatedCell> = {};
  const visiting = new Set<string>();

  const resolveCell = (ref: string): ComputedCellValue => {
    const upper = ref.toUpperCase();
    if (cache[upper]) {
      if (cache[upper].error) throw new Error(cache[upper].error);
      return cache[upper].value;
    }
    const cell = cells[upper];
    if (!cell) return '';
    const raw = cell.raw.trim();
    if (!raw) {
      cache[upper] = { value: '' };
      return '';
    }
    if (!raw.startsWith('=')) {
      const num = toNumeric(raw);
      const val = num !== null ? num : raw;
      cache[upper] = { value: val };
      return val;
    }

    if (visiting.has(upper)) {
      cache[upper] = { value: '#CIRC!', error: '#CIRC!' };
      throw new Error('#CIRC!');
    }

    visiting.add(upper);
    try {
      const computed = evaluateFormulaExpr(raw.slice(1), resolveCell);
      cache[upper] = { value: computed };
      return computed;
    } catch (err) {
      const code = err instanceof Error ? err.message : '#ERROR!';
      cache[upper] = { value: code, error: code };
      return code;
    } finally {
      visiting.delete(upper);
    }
  };

  for (const ref of Object.keys(cells)) {
    try {
      resolveCell(ref);
    } catch {
      // Errors are stored directly in cache[ref]
    }
  }

  return cache;
}

export function formatExcelDisplayValue(
  evaluated: EvaluatedCell | undefined,
  format: ExcelNumberFormat
): string {
  if (!evaluated) return '';
  if (evaluated.error) return evaluated.error;
  const val = evaluated.value;
  if (val === '') return '';
  if (typeof val === 'string') return val;

  if (format === 'currency') {
    return `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }
  if (format === 'percent') {
    return `${(val * 100).toFixed(0)}%`;
  }
  if (format === 'number') {
    return val.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(2)));
}

function evaluateExcelCheck(
  check: ExcelTaskCheck,
  cells: Record<string, ExcelCellState>,
  evaluated: Record<string, EvaluatedCell>
): { passed: boolean; message: string } {
  const ref = check.cell.toUpperCase();
  const cell = cells[ref];
  const ev = evaluated[ref];

  if (!cell) {
    return { passed: false, message: `Cell ${ref} does not exist.` };
  }

  if (check.type === 'cell_style') {
    const actual = cell[check.property];
    const passed = actual === check.expected;
    const label = check.label || `${ref} ${check.property}`;
    return {
      passed,
      message: passed ? `${label} verified` : `${label}: expected ${String(check.expected)}, got ${String(actual)}`,
    };
  }

  if (check.type === 'cell_value') {
    const val = ev?.value ?? '';
    if (typeof check.expected === 'number') {
      const num = toNumeric(val);
      const tol = check.tolerance ?? 0.01;
      const passed = num !== null && Math.abs(num - check.expected) <= tol;
      return {
        passed,
        message: passed
          ? check.label || `${ref} = ${check.expected}`
          : `${ref}: expected ${check.expected}, got "${String(val)}"`,
      };
    }
    const actualStr = String(val).trim();
    const expectedStr = check.expected.trim();
    const passed = check.caseSensitive
      ? actualStr === expectedStr
      : actualStr.toUpperCase() === expectedStr.toUpperCase();
    return {
      passed,
      message: passed
        ? check.label || `${ref} matched`
        : `${ref}: expected "${expectedStr}", got "${actualStr}"`,
    };
  }

  if (check.type === 'cell_formula') {
    const raw = cell.raw.trim();
    if (!raw.startsWith('=')) {
      return {
        passed: false,
        message: `${ref} must use a formula starting with "=" (not a hardcoded value)`,
      };
    }

    if (check.requiredFunctions && check.requiredFunctions.length > 0) {
      const upperFormula = raw.toUpperCase();
      const hasRequiredFn = check.requiredFunctions.some((fn) =>
        upperFormula.includes(`${fn.toUpperCase()}(`)
      );
      if (!hasRequiredFn) {
        return {
          passed: false,
          message: `${ref} must use ${check.requiredFunctions.join(' or ')}() formula`,
        };
      }
    }

    if (ev?.error) {
      return { passed: false, message: `${ref} formula returned ${ev.error}` };
    }

    const val = ev?.value ?? '';
    if (typeof check.expectedValue === 'number') {
      const num = toNumeric(val);
      const tol = check.tolerance ?? 0.01;
      const passed = num !== null && Math.abs(num - check.expectedValue) <= tol;
      return {
        passed,
        message: passed
          ? check.label || `${ref} formula verified`
          : `${ref} computed ${String(val)}, expected ${check.expectedValue}`,
      };
    }

    const passed = String(val).trim().toUpperCase() === check.expectedValue.trim().toUpperCase();
    return {
      passed,
      message: passed
        ? check.label || `${ref} formula verified`
        : `${ref} computed "${String(val)}", expected "${check.expectedValue}"`,
    };
  }

  return { passed: false, message: 'Unsupported check' };
}

export function evaluateExcelPaper(
  paper: ExcelPaper,
  cells: Record<string, ExcelCellState>
): EfficiencyEvaluationResult {
  const evaluated = evaluateExcelSheet(cells);

  const taskResults: EfficiencyTaskEvaluation[] = paper.tasks.map((task) => {
    const outcomes = task.checks.map((c) => evaluateExcelCheck(c, cells, evaluated));
    const passedChecks = outcomes.filter((o) => o.passed).length;
    const totalChecks = outcomes.length;
    const earnedMarks =
      totalChecks === 0
        ? 0
        : passedChecks === totalChecks
          ? task.marks
          : Math.round((task.marks * passedChecks) / totalChecks);

    const status: 'passed' | 'partial' | 'failed' =
      passedChecks === totalChecks ? 'passed' : passedChecks > 0 ? 'partial' : 'failed';

    const failedMessages = outcomes.filter((o) => !o.passed).map((o) => o.message);
    const feedback =
      status === 'passed'
        ? 'All formulas & formatting verified.'
        : failedMessages.slice(0, 2).join(' • ');

    return {
      taskId: task.id,
      title: task.title,
      instruction: task.instruction,
      earnedMarks,
      maxMarks: task.marks,
      status,
      passedChecks,
      totalChecks,
      feedback,
    };
  });

  const totalMarks = taskResults.reduce((sum, t) => sum + t.earnedMarks, 0);
  const maxMarks = paper.maxMarks;
  const percentage = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0;

  return {
    paperId: paper.id,
    paperTitle: paper.title,
    kind: 'excel',
    totalMarks,
    maxMarks,
    percentage,
    passed: percentage >= paper.passThresholdPercent,
    passThresholdPercent: paper.passThresholdPercent,
    taskResults,
  };
}
