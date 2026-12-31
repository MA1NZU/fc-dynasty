import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';

type Club = {
  id: string;
  name: string;
  primary_color: string;
  is_bot: boolean;
  played: number;
  gf: number;
  ga: number;
  points: number;
  budget: number;
};

async function LeagueTable() {
  const { data: clubs, error } = await supabase
    .from('clubs')
    .select('id, name, primary_color, is_bot, played, gf, ga, points, budget')
    .order('points', { ascending: false })
    .order('gf', { ascending: false });

  if (error) {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/50 p-4 text-sm text-red-300">
        Error loading clubs: {error.message}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
      <table className="w-full text-sm text-left">
        <thead className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
          <tr>
            <th className="px-4 py-3 w-12">#</th>
            <th className="px-4 py-3">Club</th>
            <th className="px-4 py-3 text-center">P</th>
            <th className="px-4 py-3 text-center">GF</th>
            <th className="px-4 py-3 text-center">GA</th>
            <th className="px-4 py-3 text-center">GD</th>
            <th className="px-4 py-3 text-center font-bold text-zinc-200">Pts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/70">
          {(clubs as Club[] | null)?.map((club, idx) => (
            <tr key={club.id} className="hover:bg-zinc-800/40 transition">
              <td className="px-4 py-3 font-mono text-zinc-400">{idx + 1}</td>
              <td className="px-4 py-3 flex items-center gap-3 font-medium">
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: club.primary_color }}
                />
                <span>{club.name}</span>
                {club.is_bot && (
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    Bot
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-center text-zinc-300">{club.played}</td>
              <td className="px-4 py-3 text-center text-zinc-300">{club.gf}</td>
              <td className="px-4 py-3 text-center text-zinc-300">{club.ga}</td>
              <td className="px-4 py-3 text-center text-zinc-300">{club.gf - club.ga}</td>
              <td className="px-4 py-3 text-center font-bold text-white">{club.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">FC Dynasty</h1>
            <p className="text-sm text-zinc-400">Premier Division • Season 1</p>
          </div>
          <span className="rounded-full bg-emerald-950 border border-emerald-800 px-3 py-1 text-xs font-medium text-emerald-300">
            Live Table
          </span>
        </header>

        <Suspense
          fallback={
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
              Loading league table...
            </div>
          }
        >
          <LeagueTable />
        </Suspense>
      </div>
    </main>
  );
}
