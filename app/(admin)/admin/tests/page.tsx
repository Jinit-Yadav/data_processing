'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';

interface Test {
  _id: string;
  title: string;
  subject: string;
  totalMarks: number;
  totalTime: number;
  isPublished: boolean;
  questionCount: number;
  createdAt: string;
}

export default function TestsManagementPage() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await fetch('/api/admin/tests');
        const result = await response.json();

        if (result.success) {
          setTests(result.data);
        }
      } catch (error) {
        console.error('[v0] Failed to fetch tests:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, []);

  const handleDeleteTest = async (testId: string) => {
    if (!confirm('Are you sure you want to delete this test and all its questions?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/tests/${testId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTests(tests.filter((t) => t._id !== testId));
      }
    } catch (error) {
      console.error('[v0] Failed to delete test:', error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Manage Tests</h1>
          <p className="text-muted-foreground">
            Create, edit, and manage test series
          </p>
        </div>

        <Link href="/admin/tests/create">
          <Button className="gap-2">
            <Plus size={20} />
            Create Test
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      ) : tests.length === 0 ? (
        <Card>
          <CardContent className="pt-8 text-center">
            <p className="text-muted-foreground mb-4">No tests created yet</p>
            <Link href="/admin/tests/create">
              <Button>Create Your First Test</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tests.map((test) => (
            <Card key={test._id} className="hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-foreground">
                        {test.title}
                      </h3>
                      {test.isPublished && (
                        <span className="text-xs bg-green-500/20 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                          Published
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {test.subject}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{test.questionCount} questions</span>
                      <span>{test.totalTime} minutes</span>
                      <span>{test.totalMarks} marks</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/admin/tests/${test._id}/questions`}>
                      <Button variant="ghost" size="sm" title="Add/Edit Questions">
                        <Edit size={18} />
                      </Button>
                    </Link>

                    <Link href={`/admin/tests/${test._id}`}>
                      <Button variant="ghost" size="sm" title="Edit Test">
                        <Edit size={18} />
                      </Button>
                    </Link>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTest(test._id)}
                      className="text-destructive hover:text-destructive"
                      title="Delete Test"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
