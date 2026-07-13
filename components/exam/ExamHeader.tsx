'use client';

import { useEffect, useState } from 'react';

interface ExamHeaderProps {
  testTitle: string;
  duration: number; // in minutes
  totalQuestions: number;
  currentQuestion: number;
  onTimeUp?: () => void;
}

export function ExamHeader({
  testTitle,
  duration,
  totalQuestions,
  currentQuestion,
  onTimeUp,
}: ExamHeaderProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration * 60); // Convert to seconds
  const [timerActive, setTimerActive] = useState(true);

  useEffect(() => {
    if (!timerActive) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive, onTimeUp]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  const isWarning = timeRemaining <= 300; // Warning at 5 minutes
  const isCritical = timeRemaining <= 60; // Critical at 1 minute

  let timerColor = 'text-foreground';
  let timerBgColor = 'bg-secondary/20';

  if (isCritical) {
    timerColor = 'text-destructive';
    timerBgColor = 'bg-destructive/10';
  } else if (isWarning) {
    timerColor = 'text-yellow-600';
    timerBgColor = 'bg-yellow-100/20';
  }

  return (
    <div className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{testTitle}</h2>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestion} of {totalQuestions}
          </p>
        </div>

        <div className={`px-6 py-3 rounded-lg ${timerBgColor}`}>
          <div className="text-center">
            <p className="text-xs font-medium text-muted-foreground mb-1">Time Remaining</p>
            <p className={`text-3xl font-bold font-mono ${timerColor}`}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </p>
            {isCritical && (
              <p className="text-xs text-destructive font-semibold mt-1">Hurry up!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
