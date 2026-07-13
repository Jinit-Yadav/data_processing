'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from './ImageUploader';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, X } from 'lucide-react';

interface QuestionFormProps {
  testId: string;
  sectionIndex: number;
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export function QuestionForm({
  testId,
  sectionIndex,
  onSubmit,
  isLoading = false,
  onCancel,
}: QuestionFormProps) {
  const [formData, setFormData] = useState({
    questionText: '',
    questionImageUrl: '',
    questionType: 'mcq' as const,
    options: [
      { text: '', imageUrl: '', isCorrect: false },
      { text: '', imageUrl: '', isCorrect: false },
    ],
    correctAnswer: 0,
    solutionText: '',
    solutionImageUrls: [] as string[],
    explanationText: '',
    difficultyLevel: 'medium' as const,
  });

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { text: '', imageUrl: '', isCorrect: false }],
    });
  };

  const handleRemoveOption = (index: number) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData({ ...formData, options: newOptions });
    }
  };

  const handleOptionChange = (
    index: number,
    field: string,
    value: any
  ) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  const handleAddSolutionImage = () => {
    setFormData({
      ...formData,
      solutionImageUrls: [...(formData.solutionImageUrls || []), ''],
    });
  };

  const handleRemoveSolutionImage = (index: number) => {
    setFormData({
      ...formData,
      solutionImageUrls: formData.solutionImageUrls?.filter((_, i) => i !== index) || [],
    });
  };

  const handleSolutionImageUpload = (index: number, url: string) => {
    const newUrls = [...(formData.solutionImageUrls || [])];
    newUrls[index] = url;
    setFormData({ ...formData, solutionImageUrls: newUrls });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate at least one option is marked as correct
    const hasCorrect = formData.options.some((opt) => opt.isCorrect);
    if (!hasCorrect) {
      alert('Please mark at least one option as correct');
      return;
    }

    await onSubmit({
      testId,
      sectionIndex,
      ...formData,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Question Details</CardTitle>
          <CardDescription>Add question text and optionally an image</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Question Text *
            </label>
            <textarea
              value={formData.questionText}
              onChange={(e) =>
                setFormData({ ...formData, questionText: e.target.value })
              }
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
              placeholder="Enter question text..."
              required
            />
          </div>

          <ImageUploader
            folder="questions"
            onUpload={(url) =>
              setFormData({ ...formData, questionImageUrl: url })
            }
            label="Question Image (Optional - for diagrams, graphs, etc.)"
          />

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Difficulty Level
            </label>
            <select
              value={formData.difficultyLevel}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  difficultyLevel: e.target.value as any,
                })
              }
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Answer Options</CardTitle>
          <CardDescription>Add options and mark the correct answer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.options.map((option, index) => (
            <div
              key={index}
              className="p-4 border border-border rounded-lg space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Option {index + 1}</span>
                {formData.options.length > 2 && (
                  <button
                    onClick={() => handleRemoveOption(index)}
                    type="button"
                    className="text-destructive hover:text-destructive/90"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              <textarea
                value={option.text}
                onChange={(e) =>
                  handleOptionChange(index, 'text', e.target.value)
                }
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px]"
                placeholder={`Enter option ${index + 1} text...`}
              />

              {option.imageUrl && (
                <div className="w-full h-32 bg-muted rounded-lg overflow-hidden">
                  <img
                    src={option.imageUrl}
                    alt={`Option ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <ImageUploader
                folder="options"
                onUpload={(url) =>
                  handleOptionChange(index, 'imageUrl', url)
                }
                label={`Option ${index + 1} Image (Optional)`}
              />

              <div className="flex items-center space-x-2">
                <Checkbox
                  id={`correct-${index}`}
                  checked={option.isCorrect}
                  onCheckedChange={(checked) =>
                    handleOptionChange(index, 'isCorrect', checked)
                  }
                />
                <label htmlFor={`correct-${index}`} className="text-sm cursor-pointer">
                  Mark as correct answer
                </label>
              </div>
            </div>
          ))}

          <Button
            onClick={handleAddOption}
            type="button"
            variant="outline"
            className="w-full"
          >
            <Plus size={18} className="mr-2" />
            Add Option
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Solution & Explanation</CardTitle>
          <CardDescription>Help students understand the correct answer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Solution Text
            </label>
            <textarea
              value={formData.solutionText}
              onChange={(e) =>
                setFormData({ ...formData, solutionText: e.target.value })
              }
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
              placeholder="Explain the solution step by step..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Solution Images (for step-by-step diagrams)
            </label>
            <div className="space-y-3">
              {formData.solutionImageUrls?.map((url, index) => (
                <div
                  key={index}
                  className="relative w-full h-32 bg-muted rounded-lg overflow-hidden border border-border"
                >
                  <img
                    src={url}
                    alt={`Solution step ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleRemoveSolutionImage(index)}
                    type="button"
                    className="absolute top-2 right-2 bg-destructive text-white p-1 rounded-full hover:bg-destructive/90"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}

              <Button
                onClick={handleAddSolutionImage}
                type="button"
                variant="outline"
                className="w-full"
              >
                <Plus size={18} className="mr-2" />
                Add Solution Image
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Explanation Text
            </label>
            <textarea
              value={formData.explanationText}
              onChange={(e) =>
                setFormData({ ...formData, explanationText: e.target.value })
              }
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
              placeholder="Additional explanation or key concepts..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? 'Creating...' : 'Create Question'}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} type="button" variant="outline">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
