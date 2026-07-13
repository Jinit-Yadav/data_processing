'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ExamHeader } from '@/components/exam/ExamHeader';
import { QuestionDisplay } from '@/components/exam/QuestionDisplay';
import { QuestionPalette } from '@/components/exam/QuestionPalette';
import { ExamFooter } from '@/components/exam/ExamFooter';

interface Question {
  _id: string;
  questionNumber: number;
  question: string;
  type: 'single' | 'multiple';
  options: Array<{ label: string; value: string }>;
  marks: number;
  sectionId: string;
}

interface QuestionState {
  questionId: string;
  answered: boolean;
  markedForReview: boolean;
  visited: boolean;
}

interface ExamData {
  test: {
    _id: string;
    title: string;
    duration: number;
    totalMarks: number;
  };
  questions: Question[];
  answers: Record<string, { answer: string; markedForReview: boolean }>;
}

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;

  const [examData, setExamData] = useState<ExamData | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questionStates, setQuestionStates] = useState<Map<string, QuestionState>>(
    new Map()
  );
  const [answers, setAnswers] = useState<Record<string, { answer: string; markedForReview: boolean }>>({});

  // Fetch attempt data
  useEffect(() => {
    const fetchAttempt = async () => {
      try {
        const response = await fetch(`/api/attempts/${attemptId}`);
        const data = await response.json();

        if (data.success) {
          const test = data.data.test;
          const questions = await fetchQuestions(test._id);
          
          setExamData({
            test,
            questions,
            answers: data.data.answers || {},
          });

          setAnswers(data.data.answers || {});
          initializeQuestionStates(questions, data.data.answers || {});
        } else {
          router.push('/tests');
        }
      } catch (error) {
        console.error('Failed to fetch exam data:', error);
        router.push('/tests');
      } finally {
        setLoading(false);
      }
    };

    fetchAttempt();
  }, [attemptId, router]);

  const fetchQuestions = async (testId: string): Promise<Question[]> => {
    const response = await fetch(`/api/tests/${testId}`);
    const data = await response.json();
    return data.success ? data.data.questions : [];
  };

  const initializeQuestionStates = (
    questions: Question[],
    existingAnswers: Record<string, { answer: string; markedForReview: boolean }>
  ) => {
    const states = new Map<string, QuestionState>();
    questions.forEach((q) => {
      const answer = existingAnswers[q._id];
      states.set(q._id, {
        questionId: q._id,
        answered: !!answer?.answer,
        markedForReview: answer?.markedForReview || false,
        visited: !!answer,
      });
    });
    setQuestionStates(states);
  };

  const handleAnswerChange = useCallback(
    async (questionId: string, answer: string, markedForReview: boolean) => {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: { answer, markedForReview },
      }));

      setQuestionStates((prev) => {
        const newStates = new Map(prev);
        newStates.set(questionId, {
          ...newStates.get(questionId)!,
          answered: !!answer,
          markedForReview,
          visited: true,
        });
        return newStates;
      });

      // Save answer to DB (debounced would be better in production)
      try {
        await fetch(`/api/attempts/${attemptId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId, answer, markedForReview }),
        });
      } catch (error) {
        console.error('Failed to save answer:', error);
      }
    },
    [attemptId]
  );

  const handleSubmit = async () => {
    if (!window.confirm('Are you sure you want to submit the test? You cannot go back after submission.')) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        router.push(`/results/${attemptId}`);
      } else {
        alert(data.error || 'Failed to submit test');
        setSubmitting(false);
      }
    } catch (error) {
      console.error('Failed to submit test:', error);
      setSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    alert('Time is up! Your test is being submitted...');
    handleSubmit();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-4"></div>
          <p className="text-foreground font-medium">Loading exam...</p>
        </div>
      </div>
    );
  }

  if (!examData || examData.questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <p className="text-foreground">Failed to load exam. Please try again.</p>
      </div>
    );
  }

  const question = examData.questions[currentQuestion - 1];
  const userAnswer = answers[question._id];

  return (
    <div className="flex flex-col h-screen bg-background">
      <ExamHeader
        testTitle={examData.test.title}
        duration={examData.test.duration}
        totalQuestions={examData.questions.length}
        currentQuestion={currentQuestion}
        onTimeUp={handleTimeUp}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-3xl mx-auto">
            <QuestionDisplay
              question={question}
              userAnswer={userAnswer?.answer}
              markedForReview={userAnswer?.markedForReview}
              onAnswerChange={handleAnswerChange}
              onMarkForReview={() => {}}
              disabled={submitting}
            />
          </div>
        </div>

        <QuestionPalette
          totalQuestions={examData.questions.length}
          questionStates={questionStates}
          currentQuestion={currentQuestion}
          onQuestionSelect={setCurrentQuestion}
          disabled={submitting}
        />
      </div>

      <ExamFooter
        currentQuestion={currentQuestion}
        totalQuestions={examData.questions.length}
        onPrevious={() => setCurrentQuestion((prev) => Math.max(1, prev - 1))}
        onNext={() =>
          setCurrentQuestion((prev) =>
            Math.min(examData.questions.length, prev + 1)
          )
        }
        onSubmit={handleSubmit}
        loading={submitting}
      />
    </div>
  );
}
