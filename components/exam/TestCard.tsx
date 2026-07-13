'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface TestCardProps {
  _id: string;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  subject: string;
  difficulty: string;
  sections?: Array<{ name: string; questionCount: number }>;
}

export function TestCard(props: TestCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStartTest = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testId: props._id }),
      });

      const data = await response.json();

      if (data.success) {
        router.push(`/exam/${data.data.attemptId}`);
      }
    } catch (error) {
      console.error('Failed to start test:', error);
      setLoading(false);
    }
  };

  const difficultyColors: Record<string, string> = {
    easy: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    hard: 'bg-red-100 text-red-800',
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <CardTitle className="text-xl mb-1">{props.title}</CardTitle>
            <CardDescription className="text-base">{props.subject}</CardDescription>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${difficultyColors[props.difficulty] || 'bg-gray-100'}`}>
            {props.difficulty}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{props.description}</p>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{props.duration}</div>
            <div className="text-xs text-muted-foreground">Minutes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{props.totalMarks}</div>
            <div className="text-xs text-muted-foreground">Total Marks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {props.sections?.reduce((sum, s) => sum + s.questionCount, 0) || 0}
            </div>
            <div className="text-xs text-muted-foreground">Questions</div>
          </div>
        </div>

        {props.sections && props.sections.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Sections:</p>
            {props.sections.map((section, idx) => (
              <div key={idx} className="flex justify-between text-sm text-muted-foreground">
                <span>{section.name}</span>
                <span>{section.questionCount} questions</span>
              </div>
            ))}
          </div>
        )}

        <Button
          onClick={handleStartTest}
          disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-10 rounded-lg font-medium"
        >
          {loading ? 'Starting...' : 'Start Test'}
        </Button>
      </CardContent>
    </Card>
  );
}
