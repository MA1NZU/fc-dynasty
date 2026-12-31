import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';

type ClubRef = { name: string; primary_color: string };
type MatchRow = {
  id: string;
  match_day: number;
  kickoff_at: string;
  status: string;
  home_score: number;
  away_score: number;
  home: ClubRef | null;
  away: ClubRef | null;
};

async function FixturesList() {
  const { data: matches, error } = await supabase
    .from('matches')
    .select(
      'id, match_day, kickoff_at, status, home_score, away_score, home:clubs!home_club_id(name, primary_color), away:clubs!away_club_id(name, primary_color)'
    )
    .order('match_day', { ascending: true })
    .limit(30);

  if (error) {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/50 p-4 text-sm text-red-300">
        Error loading fixtures: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {(matches as unknown as MatchRow[] | null)?.map((m) => (
        <div
          key={m.id}
          className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm"
        >
          <div className="w-20 text-xs font-mono text-zinc-400">Day {m.match_day}</div>
          <div className="flex-1 flex items-center justify-center gap-3">
            <span className="flex-1 text-right font-medium text-zinc-100">
              {m.home?.name ?? 'TBD'}
            </span>
            <span className="px-3 py-1 rounded-md bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-300">
              {m.status === 'scheduled' ? 'vs' : `${m.home_score} - ${m.away_score}`}
            </span>
            <span className="flex-1 text-left font-medium text-zinc-100">
              {m.away?.name ?? 'TBD'}
            </span>
          </div>
          <div className="w-24 text-right text-[11px] uppercase tracking-wider text-zinc-400">
            {m.status}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FixturesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Fixtures</h1>
        <p className="text-sm text-zinc-400">First 30 scheduled matches • Season 1</p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
            Loading fixtures...
          </div>
        }
      >
        <FixturesList />
      </Suspense>
    </div>
  );
}
