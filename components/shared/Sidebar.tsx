'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
  { label: 'Tests', href: '/tests', icon: '📝' },
  { label: 'Results', href: '/results', icon: '📈' },
  { label: 'Profile', href: '/profile', icon: '👤' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sidebar-primary/10 flex items-center justify-center">
            <span className="text-xl font-bold text-sidebar-primary">G</span>
          </div>
          <h1 className="text-xl font-bold text-sidebar-foreground">GATEPrep</h1>
        </div>
      </div>

      <nav className="flex-1 p-6 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
              pathname === item.href
                ? 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-6 border-t border-sidebar-border">
        <div className="p-4 bg-sidebar-accent/20 rounded-lg">
          <p className="text-xs text-sidebar-foreground font-semibold mb-2">Pro Tip</p>
          <p className="text-xs text-sidebar-foreground/80">
            Take practice tests regularly to improve your score
          </p>
        </div>
      </div>
    </aside>
  );
}
