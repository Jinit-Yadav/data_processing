'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Attempt {
  _id: string;
  testTitle: string;
  testSubject: string;
  score: number;
  totalMarks: number;
  percentageScore: string;
  timeSpent: number;
  submittedAt: string;
}

interface HistoryData {
  attempts: Attempt[];
  stats: {
    totalTests: number;
    avgScore: string;
    totalScore: number;
    totalMarks: number;
  };
}

export default function ResultsPage() {
  const [data, setData] = useState<HistoryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/history');
        const result = await response.json();

        if (result.success) {
          setData(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Test Results</h1>
        <p className="text-muted-foreground">
          Review your test performance and track your progress
        </p>
      </div>

      {/* Stats Cards */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{data.stats.totalTests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{data.stats.avgScore}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {Math.round(data.stats.totalScore)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                of {data.stats.totalMarks}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Best Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {data.attempts.length > 0
                  ? Math.max(...data.attempts.map((a) => parseFloat(a.percentageScore))).toFixed(1)
                  : '—'}
                %
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Test Results</CardTitle>
          <CardDescription>Complete history of your test attempts</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-secondary rounded animate-pulse" />
              ))}
            </div>
          ) : data?.attempts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No test results yet. Take your first test to see your performance!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border">
                  <tr>
                    <th className="text-left font-semibold text-foreground px-4 py-3">Test</th>
                    <th className="text-left font-semibold text-foreground px-4 py-3">Subject</th>
                    <th className="text-center font-semibold text-foreground px-4 py-3">Score</th>
                    <th className="text-center font-semibold text-foreground px-4 py-3">Percentage</th>
                    <th className="text-center font-semibold text-foreground px-4 py-3">Time</th>
                    <th className="text-left font-semibold text-foreground px-4 py-3">Date</th>
                    <th className="text-center font-semibold text-foreground px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.attempts.map((attempt) => (
                    <tr
                      key={attempt._id}
                      className="border-b border-border hover:bg-secondary/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {attempt.testTitle}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{attempt.testSubject}</td>
                      <td className="px-4 py-3 text-center text-foreground font-semibold">
                        {attempt.score.toFixed(2)} / {attempt.totalMarks}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                          {attempt.percentageScore}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {attempt.timeSpent} min
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(attempt.submittedAt)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Link href={`/results/${attempt._id}`}>
                          <button className="text-primary hover:text-primary/80 font-medium text-sm">
                            Review
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
