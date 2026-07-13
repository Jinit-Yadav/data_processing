'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth';

export function Navbar() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      setLoading(false);
    }
  };

  return (
    <nav className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <span className="text-xl font-bold text-primary">G</span>
        </div>
        <h1 className="text-lg font-semibold text-foreground">GATEPrep</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-sm text-muted-foreground">Welcome, Student</div>
        <Button
          onClick={handleLogout}
          disabled={loading}
          variant="outline"
          className="text-sm h-9 px-4 border-border hover:bg-secondary/50"
        >
          {loading ? 'Logging out...' : 'Logout'}
        </Button>
      </div>
    </nav>
  );
}
