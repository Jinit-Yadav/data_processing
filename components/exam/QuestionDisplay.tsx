'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

interface Option {
  label: string;
  value: string;
}

interface Question {
  _id: string;
  questionNumber: number;
  question: string;
  type: 'single' | 'multiple';
  options: Option[];
  marks: number;
  sectionId: string;
}

interface QuestionDisplayProps {
  question: Question;
  userAnswer?: string;
  markedForReview?: boolean;
  onAnswerChange: (answerId: string, answer: string, markedForReview: boolean) => void;
  onMarkForReview: (marked: boolean) => void;
  disabled?: boolean;
}

export function QuestionDisplay({
  question,
  userAnswer,
  markedForReview = false,
  onAnswerChange,
  onMarkForReview,
  disabled = false,
}: QuestionDisplayProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(userAnswer || null);
  const [isMarked, setIsMarked] = useState(markedForReview);

  useEffect(() => {
    setSelectedAnswer(userAnswer || null);
    setIsMarked(markedForReview);
  }, [question._id, userAnswer, markedForReview]);

  const handleOptionChange = (value: string) => {
    setSelectedAnswer(value);
    onAnswerChange(question._id, value, isMarked);
  };

  const handleMarkChange = (marked: boolean) => {
    setIsMarked(marked);
    if (selectedAnswer) {
      onAnswerChange(question._id, selectedAnswer, marked);
    }
    onMarkForReview(marked);
  };

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="mb-6">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-lg font-semibold text-foreground">
              Q{question.questionNumber}: {question.question}
            </h3>
            <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded">
              {question.marks} Mark{question.marks > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {question.options.map((option) => (
            <label
              key={option.value}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                selectedAnswer === option.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              } ${disabled && 'opacity-50 cursor-not-allowed'}`}
            >
              <input
                type="radio"
                name={`question-${question._id}`}
                value={option.value}
                checked={selectedAnswer === option.value}
                onChange={() => handleOptionChange(option.value)}
                disabled={disabled}
                className="w-4 h-4"
              />
              <span className="font-medium">{option.label}.</span>
              <span className="text-foreground">{option.value}</span>
            </label>
          ))}
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-border">
          <Checkbox
            checked={isMarked}
            onCheckedChange={(checked) => handleMarkChange(checked === true)}
            disabled={disabled}
            id={`mark-${question._id}`}
          />
          <label
            htmlFor={`mark-${question._id}`}
            className="text-sm font-medium text-foreground cursor-pointer"
          >
            Mark for Review
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
