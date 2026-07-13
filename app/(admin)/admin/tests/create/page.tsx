'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TestForm } from '@/components/admin/TestForm';

export default function CreateTestPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create test');
      }

      router.push(`/admin/tests/${result.data._id}/questions`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create test';
      alert(errorMessage);
      console.error('[v0] Create test error:', errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Create New Test</h1>
        <p className="text-muted-foreground">
          Set up your test series with sections and configuration
        </p>
      </div>

      <TestForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        onCancel={() => router.back()}
      />
    </div>
  );
}
