'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Trophy, Calendar, Users, Radio, ArrowLeftRight, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';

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
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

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

        <div className="flex items-center gap-2 shrink-0">
          {signedIn ? (
            <>
              <Link
                href="/claim"
                className="hidden sm:inline-block px-2.5 py-1 rounded-md bg-emerald-950 border border-emerald-800 text-xs text-emerald-300 hover:bg-emerald-900 transition"
              >
                My Club
              </Link>
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="p-1.5 rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white transition"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-xs font-semibold text-zinc-950 transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
