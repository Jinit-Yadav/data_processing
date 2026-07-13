'use client';

import { cn } from '@/lib/utils';

interface QuestionState {
  questionId: string;
  answered: boolean;
  markedForReview: boolean;
  visited: boolean;
}

interface QuestionPaletteProps {
  totalQuestions: number;
  questionStates: Map<string, QuestionState>;
  currentQuestion: number;
  onQuestionSelect: (questionNumber: number) => void;
  disabled?: boolean;
}

export function QuestionPalette({
  totalQuestions,
  questionStates,
  currentQuestion,
  onQuestionSelect,
  disabled = false,
}: QuestionPaletteProps) {
  const getQuestionColor = (qNum: number) => {
    const state = Array.from(questionStates.values())[qNum - 1];
    if (!state) return 'white';

    if (state.markedForReview && !state.answered) {
      return 'red'; // Marked but unanswered
    } else if (state.markedForReview && state.answered) {
      return 'yellow'; // Marked and answered
    } else if (state.answered) {
      return 'green'; // Answered
    }
    return 'white'; // Unanswered
  };

  const colorMap: Record<string, string> = {
    white: 'bg-gray-100 border-gray-300 text-gray-700',
    green: 'bg-green-100 border-green-400 text-green-700',
    yellow: 'bg-yellow-100 border-yellow-400 text-yellow-700',
    red: 'bg-red-100 border-red-400 text-red-700',
  };

  const stats = {
    answered: Array.from(questionStates.values()).filter(
      (q) => q.answered && !q.markedForReview
    ).length,
    markedAndAnswered: Array.from(questionStates.values()).filter(
      (q) => q.answered && q.markedForReview
    ).length,
    markedForReview: Array.from(questionStates.values()).filter(
      (q) => !q.answered && q.markedForReview
    ).length,
    unanswered: Array.from(questionStates.values()).filter(
      (q) => !q.answered && !q.markedForReview
    ).length,
  };

  return (
    <div className="bg-card border-l border-border p-4 w-80 overflow-y-auto max-h-[calc(100vh-150px)]">
      <div className="mb-6">
        <h3 className="font-semibold text-foreground mb-4">Question Palette</h3>

        <div className="space-y-2 text-sm mb-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded border-2 border-green-400 bg-green-100"></div>
            <span className="text-muted-foreground">
              Answered: <span className="font-semibold">{stats.answered}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded border-2 border-yellow-400 bg-yellow-100"></div>
            <span className="text-muted-foreground">
              Marked for Review: <span className="font-semibold">{stats.markedForReview + stats.markedAndAnswered}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded border-2 border-gray-300 bg-gray-100"></div>
            <span className="text-muted-foreground">
              Not Answered: <span className="font-semibold">{stats.unanswered}</span>
            </span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-muted-foreground mb-3 uppercase">Questions</p>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: totalQuestions }).map((_, idx) => {
            const qNum = idx + 1;
            const color = getQuestionColor(qNum);
            const isCurrentQuestion = qNum === currentQuestion;

            return (
              <button
                key={qNum}
                onClick={() => onQuestionSelect(qNum)}
                disabled={disabled}
                className={cn(
                  'w-10 h-10 rounded border-2 font-semibold text-xs transition-all',
                  colorMap[color],
                  isCurrentQuestion && 'ring-2 ring-offset-2 ring-primary',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {qNum}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
