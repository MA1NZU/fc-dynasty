import Link from 'next/link';
import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';

async function DashboardStats() {
  const [{ data: league }, { count: clubCount }, { count: matchCount }] = await Promise.all([
    supabase.from('leagues').select('name, season_number, season_day').limit(1).single(),
    supabase.from('clubs').select('*', { count: 'exact', head: true }),
    supabase.from('matches').select('*', { count: 'exact', head: true }),
  ]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <p className="text-xs uppercase tracking-wider text-zinc-400">Active League</p>
        <p className="mt-1 text-xl font-bold text-white">{league?.name ?? 'Premier Division'}</p>
        <p className="mt-1 text-xs text-zinc-400">
          Season {league?.season_number ?? 1} • Day {league?.season_day ?? 1} of 30
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <p className="text-xs uppercase tracking-wider text-zinc-400">Clubs</p>
        <p className="mt-1 text-xl font-bold text-white">{clubCount ?? 0}</p>
        <p className="mt-1 text-xs text-zinc-400">10-team division with bots</p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <p className="text-xs uppercase tracking-wider text-zinc-400">Scheduled Fixtures</p>
        <p className="mt-1 text-xl font-bold text-white">{matchCount ?? 0}</p>
        <p className="mt-1 text-xs text-zinc-400">Double round-robin</p>
      </div>
    </div>
  );
}

const quickLinks = [
  { href: '/league', title: 'League Table', desc: 'Standings, goal difference, and bot clubs' },
  { href: '/squad', title: 'Squad & Tactics', desc: 'Inspect your 16-player roster, stamina, and ratings' },
  { href: '/fixtures', title: 'Fixtures', desc: 'Upcoming matchdays and kickoff schedule' },
  { href: '/matchday', title: 'Live Matchday', desc: 'Commentary, 2D pitch highlights, and live subs' },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-emerald-900/60 bg-gradient-to-br from-emerald-950/60 to-zinc-950 p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          30-Day Dynasty
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Welcome to FC Dynasty</h1>
        <p className="mt-2 max-w-xl text-sm text-zinc-300">
          Manage your club across 30-day seasons, make live tactical changes and subs during daily
          kickoffs, and build a lasting dynasty against your friends.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/league"
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition"
          >
            View League Table
          </Link>
          <Link
            href="/matchday"
            className="rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 transition"
          >
            Open Matchday
          </Link>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 text-sm text-zinc-400">
            Loading season overview...
          </div>
        }
      >
        <DashboardStats />
      </Suspense>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:border-zinc-700 p-5 transition"
          >
            <h2 className="font-semibold text-white">{item.title}</h2>
            <p className="mt-1 text-sm text-zinc-400">{item.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
