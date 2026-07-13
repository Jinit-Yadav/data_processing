'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { QuestionForm } from '@/components/admin/QuestionForm';
import { Edit, Trash2, Plus, ChevronUp, ChevronDown } from 'lucide-react';

interface Question {
  _id: string;
  questionText: string;
  sectionIndex: number;
  difficultyLevel: string;
  options: any[];
}

export default function QuestionManagementPage() {
  const params = useParams();
  const router = useRouter();
  const testId = params.testId as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [test, setTest] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [testRes, questionsRes] = await Promise.all([
          fetch(`/api/admin/tests/${testId}`),
          fetch(`/api/admin/questions?testId=${testId}`),
        ]);

        if (testRes.ok) {
          const testData = await testRes.json();
          setTest(testData.data);
        }

        if (questionsRes.ok) {
          const questionsData = await questionsRes.json();
          setQuestions(questionsData.data || []);
        }
      } catch (error) {
        console.error('[v0] Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [testId]);

  const handleAddQuestion = async (data: any) => {
    try {
      const response = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create question');
      }

      const result = await response.json();
      setQuestions([...questions, result.data]);
      setShowForm(false);
      alert('Question added successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add question';
      alert(errorMessage);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Delete this question?')) return;

    try {
      const response = await fetch(`/api/admin/questions/${questionId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete question');
      }

      setQuestions(questions.filter((q) => q._id !== questionId));
    } catch (error) {
      console.error('[v0] Delete error:', error);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Button
            variant="ghost"
            className="mb-2"
            onClick={() => router.back()}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold text-foreground mb-1">
            {test?.title}
          </h1>
          <p className="text-muted-foreground">
            Add and manage questions for this test
          </p>
        </div>

        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          <Plus size={20} />
          {showForm ? 'Cancel' : 'Add Question'}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardContent className="pt-6">
            <QuestionForm
              testId={testId}
              sectionIndex={0}
              onSubmit={handleAddQuestion}
              onCancel={() => setShowForm(false)}
            />
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <Card>
          <CardContent className="pt-8 text-center">
            <p className="text-muted-foreground mb-4">No questions added yet</p>
            <Button onClick={() => setShowForm(true)}>Add Your First Question</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <Card key={question._id} className="hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-primary">Q{index + 1}</span>
                      <h3 className="text-foreground font-medium flex-1">
                        {question.questionText.substring(0, 80)}...
                      </h3>
                      <span className="text-xs bg-secondary px-2 py-1 rounded">
                        {question.difficultyLevel}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {question.options.length} options
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteQuestion(question._id)}
                      className="text-destructive hover:text-destructive"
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

      {questions.length > 0 && (
        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Total questions: {questions.length}
          </p>
          <Button onClick={() => router.push('/admin/tests')}>Back to Tests</Button>
        </div>
      )}
    </div>
  );
}
