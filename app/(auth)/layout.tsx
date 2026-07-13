import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GATEPrep - Authentication',
  description: 'Sign in or create an account to access GATE exam preparation',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-secondary/30">
      {children}
    </div>
  );
}
