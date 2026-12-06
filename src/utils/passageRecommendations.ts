import { Difficulty, ExamId, Language, Passage } from '../types';
import { PASSAGES_DATA } from '../data/passages';
import { EXAMS_DATA } from '../data/exams';

export interface UpNextRecommendation {
  passage: Passage;
  reason: string;
  examLabel: string;
  topicLabel: string;
  difficultyLabel: string;
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
  exam_level: 4
};

export function formatDifficultyLabel(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'easy':
      return 'Easy';
    case 'medium':
      return 'Medium';
    case 'hard':
      return 'Hard';
    case 'exam_level':
      return 'Exam Level';
    default:
      return 'Medium';
  }
}

/**
 * Recommends the next practice passage after completing a typing test, prioritizing:
 * 1. Next progressive difficulty passage in the same syllabus topic / exam.
 * 2. Next syllabus topic for the same exam (stepping up difficulty when qualified/accurate).
 * 3. Any syllabus passage in the same language & target exam.
 * 4. Next passage in the same language.
 */
export function getUpNextPassage(options: {
  currentPassageId: string;
  language: Language;
  examId?: ExamId | 'general';
  accuracy?: number;
  isQualified?: boolean;
  customPassages?: Passage[];
}): UpNextRecommendation | null {
  const { currentPassageId, language, examId, accuracy = 90, isQualified = false, customPassages = [] } = options;

  const pool = [...PASSAGES_DATA, ...customPassages].filter((p) => p.language === language);
  if (pool.length === 0) return null;

  const current = pool.find((p) => p.id === currentPassageId);
  const candidates = pool.filter((p) => p.id !== currentPassageId);
  if (candidates.length === 0) return null;

  const resolvedExamId: ExamId | undefined =
    examId && examId !== 'general' ? examId : current?.examId;

  const currentRank = current ? DIFFICULTY_RANK[current.difficulty] : 1;
  const shouldStepUp = isQualified || accuracy >= 90;
  const desiredRank = shouldStepUp ? Math.min(3, currentRank + 1) : Math.max(1, currentRank);

  const matchesExam = (p: Passage, target?: ExamId): boolean => {
    if (!target) return false;
    return p.examId === target || Boolean(p.targetExams?.includes(target));
  };

  const buildRecommendation = (passage: Passage, reason: string): UpNextRecommendation => {
    const pExam = passage.examId ? EXAMS_DATA[passage.examId] : resolvedExamId ? EXAMS_DATA[resolvedExamId] : null;
    return {
      passage,
      reason,
      examLabel: pExam ? pExam.name : 'General Practice',
      topicLabel: passage.syllabusTopic || passage.domain || passage.category,
      difficultyLabel: formatDifficultyLabel(passage.difficulty)
    };
  };

  // Priority 1: Same syllabus topic, next difficulty progression
  if (current?.syllabusTopic) {
    const sameTopic = candidates
      .filter((p) => p.syllabusTopic === current.syllabusTopic)
      .sort((a, b) => Math.abs(DIFFICULTY_RANK[a.difficulty] - desiredRank) - Math.abs(DIFFICULTY_RANK[b.difficulty] - desiredRank));
    if (sameTopic.length > 0) {
      const pick = sameTopic[0];
      return buildRecommendation(
        pick,
        `Continue ${current.syllabusTopic} (${formatDifficultyLabel(pick.difficulty)})`
      );
    }
  }

  // Priority 2: Syllabus passage for the same exam, stepping up difficulty if accurate
  if (resolvedExamId) {
    const sameExamSyllabus = candidates
      .filter((p) => p.isSyllabusPassage && matchesExam(p, resolvedExamId))
      .sort((a, b) => {
        const aDirect = a.examId === resolvedExamId ? 0 : 1;
        const bDirect = b.examId === resolvedExamId ? 0 : 1;
        if (aDirect !== bDirect) return aDirect - bDirect;
        return Math.abs(DIFFICULTY_RANK[a.difficulty] - desiredRank) - Math.abs(DIFFICULTY_RANK[b.difficulty] - desiredRank);
      });

    if (sameExamSyllabus.length > 0) {
      const pick = sameExamSyllabus[0];
      const examName = EXAMS_DATA[resolvedExamId]?.name || 'Exam';
      const actionVerb = DIFFICULTY_RANK[pick.difficulty] > currentRank ? 'Step up to' : 'Revise next in';
      return buildRecommendation(
        pick,
        `${actionVerb} ${examName} • ${pick.syllabusTopic || pick.domain || pick.category} (${formatDifficultyLabel(pick.difficulty)})`
      );
    }
  }

  // Priority 3: Any syllabus passage in the same language near desired difficulty
  const anySyllabus = candidates
    .filter((p) => p.isSyllabusPassage)
    .sort((a, b) => Math.abs(DIFFICULTY_RANK[a.difficulty] - desiredRank) - Math.abs(DIFFICULTY_RANK[b.difficulty] - desiredRank));

  if (anySyllabus.length > 0) {
    const pick = anySyllabus[0];
    return buildRecommendation(
      pick,
      `Next syllabus revision topic: ${pick.syllabusTopic || pick.domain || pick.category} (${formatDifficultyLabel(pick.difficulty)})`
    );
  }

  // Priority 4: Next passage in sequence for this language
  const currIdx = pool.findIndex((p) => p.id === currentPassageId);
  const nextSeq = pool[(currIdx + 1) % pool.length] || candidates[0];
  return buildRecommendation(
    nextSeq,
    `Next ${language === 'hindi' ? 'Hindi' : 'English'} practice passage (${formatDifficultyLabel(nextSeq.difficulty)})`
  );
}
