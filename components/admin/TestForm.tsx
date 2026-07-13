'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploader } from './ImageUploader';
import { Plus, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

interface Section {
  name: string;
  timeLimit: number;
  marksPerQuestion: number;
  totalQuestions: number;
}

interface TestFormProps {
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export function TestForm({ onSubmit, isLoading = false, onCancel }: TestFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    totalTime: 180,
    totalMarks: 100,
    isPublished: false,
    imageUrl: '',
    sections: [
      {
        name: 'General Aptitude',
        timeLimit: 30,
        marksPerQuestion: 1,
        totalQuestions: 10,
      },
      {
        name: 'Technical',
        timeLimit: 150,
        marksPerQuestion: 2,
        totalQuestions: 25,
      },
    ],
  });

  const handleAddSection = () => {
    setFormData({
      ...formData,
      sections: [
        ...formData.sections,
        {
          name: '',
          timeLimit: 30,
          marksPerQuestion: 1,
          totalQuestions: 10,
        },
      ],
    });
  };

  const handleRemoveSection = (index: number) => {
    if (formData.sections.length > 1) {
      const newSections = formData.sections.filter((_, i) => i !== index);
      setFormData({ ...formData, sections: newSections });
      updateTotalTime(newSections);
    }
  };

  const handleSectionChange = (
    index: number,
    field: string,
    value: any
  ) => {
    const newSections = [...formData.sections];
    newSections[index] = { ...newSections[index], [field]: value };
    setFormData({ ...formData, sections: newSections });
    updateTotalTime(newSections);
  };

  const updateTotalTime = (sections: Section[]) => {
    const totalTime = sections.reduce((sum, sec) => sum + sec.timeLimit, 0);
    setFormData((prev) => ({ ...prev, totalTime }));
  };

  const calculateTotalMarks = () => {
    return formData.sections.reduce(
      (sum, sec) => sum + sec.marksPerQuestion * sec.totalQuestions,
      0
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...formData,
      totalMarks: calculateTotalMarks(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Test Information</CardTitle>
          <CardDescription>Create a new test series</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Test Title *
              </label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g., GATE 2024 Electrical Engineering"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Subject *
              </label>
              <Input
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                placeholder="e.g., Electrical Engineering"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
              placeholder="Test description..."
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="published"
              checked={formData.isPublished}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isPublished: checked as boolean })
              }
            />
            <label htmlFor="published" className="text-sm cursor-pointer">
              Publish this test for students
            </label>
          </div>

          <ImageUploader
            folder="tests"
            onUpload={(url) =>
              setFormData({ ...formData, imageUrl: url })
            }
            label="Test Banner Image (Optional)"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Sections</CardTitle>
          <CardDescription>
            Define sections and time allocation. Total Time: {formData.totalTime} min | Total Marks: {calculateTotalMarks()}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.sections.map((section, index) => (
            <div
              key={index}
              className="p-4 border border-border rounded-lg space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">Section {index + 1}</span>
                {formData.sections.length > 1 && (
                  <button
                    onClick={() => handleRemoveSection(index)}
                    type="button"
                    className="text-destructive hover:text-destructive/90"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Section Name
                  </label>
                  <Input
                    value={section.name}
                    onChange={(e) =>
                      handleSectionChange(index, 'name', e.target.value)
                    }
                    placeholder="e.g., General Aptitude"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Time Limit (minutes)
                  </label>
                  <Input
                    type="number"
                    value={section.timeLimit}
                    onChange={(e) =>
                      handleSectionChange(
                        index,
                        'timeLimit',
                        parseInt(e.target.value)
                      )
                    }
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Marks per Question
                  </label>
                  <Input
                    type="number"
                    value={section.marksPerQuestion}
                    onChange={(e) =>
                      handleSectionChange(
                        index,
                        'marksPerQuestion',
                        parseFloat(e.target.value)
                      )
                    }
                    step="0.5"
                    min="0.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Total Questions
                  </label>
                  <Input
                    type="number"
                    value={section.totalQuestions}
                    onChange={(e) =>
                      handleSectionChange(
                        index,
                        'totalQuestions',
                        parseInt(e.target.value)
                      )
                    }
                    min="1"
                  />
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                Section Marks: {section.marksPerQuestion * section.totalQuestions}
              </div>
            </div>
          ))}

          <Button
            onClick={handleAddSection}
            type="button"
            variant="outline"
            className="w-full"
          >
            <Plus size={18} className="mr-2" />
            Add Section
          </Button>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? 'Creating...' : 'Create Test'}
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
