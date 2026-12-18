import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crystal People (Lite) — Monthly Performance Check-Ins',
  description:
    'Crystal Group internal monthly performance check-in tool powered by Next.js, Supabase, and AI coaching.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
