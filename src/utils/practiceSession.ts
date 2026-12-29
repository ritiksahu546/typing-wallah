import { ExamId, HindiKeyboardLayout } from '../types';

/**
 * Practice session persistence for page refresh.
 *
 * /typing-test URL me examId nahi hota, isliye refresh par App default
 * CPCT/English/300s se shuru ho jata tha — user jis exam ki practice
 * kar raha tha, refresh par galat exam khul jata tha (typed draft ho
 * to bhi explicit-launch flag kabhi-kabhi restore rok deta tha).
 * Ab current practice selection sessionStorage me rehti hai aur sirf
 * reload par wapas aati hai; fresh navigation par purani session
 * zabardasti nahi khulti.
 */
export const PRACTICE_SESSION_KEY = 'tw_practice_session';

export interface PracticeSession {
  examId: ExamId;
  language: 'english' | 'hindi';
  durationSeconds: number;
  layout: HindiKeyboardLayout;
  passageId?: string;
  mode: 'practice' | 'exam';
  // Har practice attempt ki alag pehchan. Draft sirf usi session ka
  // restore hoga jisme wo bana tha — purana (khaas karke completed)
  // session nayi practice ko override nahi karega.
  sessionId?: string;
  // Test finish ho chuka hai: refresh par selection wapas aa sakta hai,
  // lekin typed draft/result dobara restore nahi hoga.
  completed?: boolean;
}

export function createPracticeSessionId(): string {
  return `ps-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Draft is session ka hai ya nahi.
 * - Completed session ka draft kabhi restore nahi.
 * - Dono id hon to barabar hona zaroori.
 * - Legacy (bina id wala) draft sirf legacy session me restore hoga;
 *   nayi session (id wali) me purana bina-id draft override nahi karega.
 */
export function draftBelongsToSession(
  draftSessionId: string | undefined,
  sessionId: string | undefined,
  completed?: boolean
): boolean {
  if (completed) return false;
  if (draftSessionId || sessionId) return Boolean(draftSessionId && sessionId && draftSessionId === sessionId);
  return true;
}

const LAYOUTS: HindiKeyboardLayout[] = [
  'remington_gail',
  'remington_cbi',
  'inscript',
  'krutidev'
];

export function serializePracticeSession(session: PracticeSession): string {
  return JSON.stringify(session);
}

export function parsePracticeSession(
  raw: string | null,
  validExamIds: ReadonlySet<string>
): PracticeSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PracticeSession>;
    if (!parsed.examId || !validExamIds.has(parsed.examId)) return null;
    if (parsed.language !== 'english' && parsed.language !== 'hindi') return null;
    if (!Number.isFinite(parsed.durationSeconds) || (parsed.durationSeconds as number) <= 0) return null;
    const layout = LAYOUTS.includes(parsed.layout as HindiKeyboardLayout)
      ? (parsed.layout as HindiKeyboardLayout)
      : 'remington_gail';
    return {
      examId: parsed.examId,
      language: parsed.language,
      durationSeconds: parsed.durationSeconds as number,
      layout,
      passageId: typeof parsed.passageId === 'string' && parsed.passageId ? parsed.passageId : undefined,
      mode: parsed.mode === 'exam' ? 'exam' : 'practice',
      sessionId: typeof parsed.sessionId === 'string' && parsed.sessionId ? parsed.sessionId : undefined,
      completed: parsed.completed === true ? true : undefined
    };
  } catch {
    return null;
  }
}
