'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Trophy, Calendar, Users, Radio, ArrowLeftRight } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/league', label: 'League', icon: Trophy },
  { href: '/fixtures', label: 'Fixtures', icon: Calendar },
  { href: '/squad', label: 'Squad', icon: Users },
  { href: '/matchday', label: 'Matchday', icon: Radio },
  { href: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-white shrink-0">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span>FC Dynasty</span>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition whitespace-nowrap ${
                  active
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/80'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 shrink-0">
          <span className="px-2 py-1 rounded-md bg-zinc-900 border border-zinc-800">
            Season 1
          </span>
        </div>
      </div>
    </header>
  );
}
