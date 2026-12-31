import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'FC Dynasty',
  description: 'Multiplayer 30-day seasonal football manager game',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        <Navbar />
        <main className="max-w-6xl mx-auto p-4 md:p-8">{children}</main>
      </body>
    </html>
  );
}
