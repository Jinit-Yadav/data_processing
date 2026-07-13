'use client';

import { Button } from '@/components/ui/button';

interface ExamFooterProps {
  currentQuestion: number;
  totalQuestions: number;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  canSubmit?: boolean;
  loading?: boolean;
}

export function ExamFooter({
  currentQuestion,
  totalQuestions,
  onPrevious,
  onNext,
  onSubmit,
  canSubmit = true,
  loading = false,
}: ExamFooterProps) {
  const isFirstQuestion = currentQuestion === 1;
  const isLastQuestion = currentQuestion === totalQuestions;

  return (
    <div className="bg-card border-t border-border px-6 py-4 flex items-center justify-between">
      <div className="text-sm text-muted-foreground">
        Question {currentQuestion} of {totalQuestions}
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={onPrevious}
          disabled={isFirstQuestion || loading}
          variant="outline"
          className="px-6 h-10 border-border hover:bg-secondary/50"
        >
          Previous
        </Button>

        {!isLastQuestion && (
          <Button
            onClick={onNext}
            disabled={loading}
            className="px-6 h-10 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Next
          </Button>
        )}

        {isLastQuestion && (
          <Button
            onClick={onSubmit}
            disabled={!canSubmit || loading}
            className="px-8 h-10 bg-green-600 hover:bg-green-700 text-white font-semibold"
          >
            {loading ? 'Submitting...' : 'Submit Test'}
          </Button>
        )}
      </div>
    </div>
  );
}
