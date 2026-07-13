'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ResultsData {
  attempt: {
    score: number;
    totalMarks: number;
    status: string;
    submittedAt: string;
    timeSpent: number;
  };
  test: {
    title: string;
    duration: number;
  };
  analytics: {
    stats: {
      correctAnswers: number;
      incorrectAnswers: number;
      unattempted: number;
      totalQuestions: number;
    };
    sectionWiseScore: Record<string, { obtained: number; total: number }>;
    difficultyWiseScore: Record<string, { obtained: number; total: number }>;
  };
  questions: Array<{
    _id: string;
    questionNumber: number;
    question: string;
    correctAnswer: string;
    userAnswer?: string;
    marks: number;
    explanation: string;
    difficulty: string;
  }>;
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;

  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/analytics/${attemptId}`);
        const result = await response.json();

        if (result.success) {
          setData(result.data);
        } else {
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Failed to fetch results:', error);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [attemptId, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-4"></div>
          <p className="text-foreground">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center">
        <p className="text-destructive">Failed to load results</p>
      </div>
    );
  }

  const percentageScore = ((data.attempt.score / data.attempt.totalMarks) * 100).toFixed(1);
  const timeInMinutes = Math.floor(data.attempt.timeSpent / 60);

  const scoreData = [
    { name: 'Correct', value: data.analytics.stats.correctAnswers, fill: '#10b981' },
    { name: 'Incorrect', value: data.analytics.stats.incorrectAnswers, fill: '#ef4444' },
    { name: 'Unattempted', value: data.analytics.stats.unattempted, fill: '#9ca3af' },
  ];

  const difficultyData = Object.entries(data.analytics.difficultyWiseScore).map(([level, scores]) => ({
    name: level.charAt(0).toUpperCase() + level.slice(1),
    obtained: scores.obtained,
    total: scores.total,
  }));

  const sectionData = Object.entries(data.analytics.sectionWiseScore).map(([section, scores]) => ({
    name: section,
    obtained: scores.obtained,
    total: scores.total,
  }));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Test Results</h1>
        <p className="text-muted-foreground">{data.test.title}</p>
      </div>

      {/* Score Card */}
      <Card className="mb-8 border-2 border-primary/20">
        <CardHeader>
          <CardTitle>Your Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold text-primary mb-2">
                {Math.round(percentageScore)}%
              </div>
              <p className="text-muted-foreground">Percentage Score</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-primary mb-2">
                {data.attempt.score.toFixed(2)}
              </div>
              <p className="text-muted-foreground">
                Out of {data.attempt.totalMarks} Marks
              </p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-primary mb-2">
                {timeInMinutes}
              </div>
              <p className="text-muted-foreground">Minutes Taken</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-primary mb-2">
                {data.analytics.stats.correctAnswers}
              </div>
              <p className="text-muted-foreground">Correct Answers</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Answer Distribution</CardTitle>
            <CardDescription>Correct, Incorrect, and Unattempted</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={scoreData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {scoreData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Difficulty-wise Performance</CardTitle>
            <CardDescription>Score by question difficulty</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={difficultyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="obtained" fill="#3b82f6" name="Obtained" />
                <Bar dataKey="total" fill="#e5e7eb" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Section-wise Performance */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Section-wise Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sectionData.map((section, idx) => {
              const percentage = ((section.obtained / section.total) * 100).toFixed(1);
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{section.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {section.obtained.toFixed(2)} / {section.total}
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted-foreground text-right">{percentage}%</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Question Review */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Question Review</CardTitle>
          <CardDescription>Review your answers and explanations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.questions.map((question) => {
              const isCorrect = question.userAnswer === question.correctAnswer;
              const isExpanded = expandedQuestion === question._id;

              return (
                <div key={question._id} className="border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() =>
                      setExpandedQuestion(isExpanded ? null : question._id)
                    }
                    className="w-full p-4 flex items-start justify-between hover:bg-secondary/50 transition-colors"
                  >
                    <div className="text-left flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-white ${
                            isCorrect ? 'bg-green-500' : 'bg-red-500'
                          }`}
                        >
                          {isCorrect ? '✓' : '✗'}
                        </span>
                        <span className="font-medium text-foreground">
                          Q{question.questionNumber}: {question.question.substring(0, 50)}...
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {isCorrect ? 'Correct' : 'Incorrect'} • {question.difficulty} • {question.marks} mark
                        {question.marks > 1 ? 's' : ''}
                      </p>
                    </div>
                    <span className="text-2xl">{isExpanded ? '−' : '+'}</span>
                  </button>

                  {isExpanded && (
                    <div className="p-4 border-t border-border bg-background space-y-3">
                      <div>
                        <p className="text-sm font-medium text-foreground mb-1">
                          Your Answer:
                        </p>
                        <p className={`text-sm ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                          {question.userAnswer || 'Not answered'}
                        </p>
                      </div>
                      {!isCorrect && (
                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">
                            Correct Answer:
                          </p>
                          <p className="text-sm text-green-600">{question.correctAnswer}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-foreground mb-1">
                          Explanation:
                        </p>
                        <p className="text-sm text-muted-foreground">{question.explanation}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Link href="/tests">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 px-6">
            Try Another Test
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" className="border-border h-10 px-6">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
