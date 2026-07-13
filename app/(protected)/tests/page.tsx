'use client';

import { useEffect, useState } from 'react';
import { TestCard } from '@/components/exam/TestCard';

interface Test {
  _id: string;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  subject: string;
  difficulty: string;
  sections?: Array<{ name: string; questionCount: number }>;
}

export default function TestsPage() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await fetch('/api/tests');
        const data = await response.json();

        if (data.success) {
          setTests(data.data);
        } else {
          setError(data.error || 'Failed to fetch tests');
        }
      } catch (err) {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Available Tests</h1>
        <p className="text-muted-foreground">
          Choose a test to start your exam preparation
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-96 bg-card rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-destructive/10 text-destructive rounded-lg">
          {error}
        </div>
      ) : tests.length === 0 ? (
        <div className="p-12 text-center bg-card rounded-lg">
          <p className="text-muted-foreground text-lg">No tests available yet.</p>
          <p className="text-muted-foreground text-sm mt-2">
            Check back soon or contact the admin to create tests.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <TestCard key={test._id} {...test} />
          ))}
        </div>
      )}
    </div>
  );
}
