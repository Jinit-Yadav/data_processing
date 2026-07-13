'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface DashboardData {
  attempts: Array<{
    _id: string;
    testTitle: string;
    testSubject: string;
    score: number;
    totalMarks: number;
    percentageScore: string;
    timeSpent: number;
    submittedAt: string;
  }>;
  stats: {
    totalTests: number;
    avgScore: string;
    totalScore: number;
    totalMarks: number;
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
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

  const bestScore = data?.attempts.length
    ? Math.max(...data.attempts.map((a) => parseFloat(a.percentageScore)))
    : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Track your progress and continue your preparation
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tests Taken
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {loading ? '—' : data?.stats.totalTests || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {data?.stats.totalTests === 0 ? 'Start your first test' : 'Keep practicing!'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {loading ? '—' : (data?.stats.avgScore ? `${data.stats.avgScore}%` : '—')}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {data?.stats.totalTests === 0 ? 'No tests taken yet' : 'Across all tests'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Best Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {loading ? '—' : (bestScore > 0 ? `${bestScore.toFixed(1)}%` : '—')}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {data?.stats.totalTests === 0 ? 'Take a test to unlock' : 'Your highest score'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Marks Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {loading ? '—' : Math.round(data?.stats.totalScore || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Out of {data?.stats.totalMarks}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Tests</CardTitle>
            <CardDescription>Your recent exam attempts</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-12 bg-secondary rounded animate-pulse" />
                ))}
              </div>
            ) : data?.attempts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  No tests taken yet. Start with a practice test!
                </p>
                <Link href="/tests">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 px-4">
                    Browse Tests
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {data?.attempts.slice(0, 5).map((attempt) => (
                  <Link key={attempt._id} href={`/results/${attempt._id}`}>
                    <div className="p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-foreground text-sm">
                          {attempt.testTitle}
                        </h4>
                        <span className="text-sm font-bold text-primary">
                          {attempt.percentageScore}%
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {attempt.testSubject} • {attempt.timeSpent} min
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Your performance summary</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-8 bg-secondary rounded animate-pulse" />
                ))}
              </div>
            ) : data?.stats.totalTests === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  Your performance data will appear here after taking tests.
                </p>
                <Link href="/tests">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 px-4">
                    Start Learning
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Total Tests Completed</span>
                    <span className="font-bold text-foreground">{data?.stats.totalTests}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Average Score</span>
                    <span className="font-bold text-foreground">{data?.stats.avgScore}%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Total Points Earned</span>
                    <span className="font-bold text-foreground">
                      {Math.round(data?.stats.totalScore || 0)} / {data?.stats.totalMarks}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
