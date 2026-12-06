import { ExamId } from '../types';
import { calculateExamScore, ExamScoreResult } from './examScoring';

export function calculateTypingMetrics(
  typedText: string,
  targetText: string,
  elapsedSeconds: number,
  totalDurationSeconds: number,
  backspaceCount: number,
  examId?: ExamId | 'general',
  language: 'english' | 'hindi' = 'english',
  scoringMode: 'exam' | 'practice' = 'exam',
  options?: { evaluationBasis?: 'elapsed' | 'total_duration' }
): ExamScoreResult {
  return calculateExamScore(
    typedText,
    targetText,
    elapsedSeconds,
    totalDurationSeconds,
    backspaceCount,
    examId,
    language,
    scoringMode,
    options
  );
}

export * from './examScoring';
