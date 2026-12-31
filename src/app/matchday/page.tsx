import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { MatchdayClient } from '@/components/MatchdayClient';
import { MatchState, Mentality, SimPlayer } from '@/lib/matchEngine';

async function MatchdayLoader() {
  const { data: clubs } = await supabase
    .from('clubs')
    .select('id, name, primary_color, mentality')
    .limit(2);

  if (!clubs || clubs.length < 2) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 text-sm text-zinc-400">
        Need at least 2 clubs in Supabase to run a match.
      </div>
    );
  }

  const [homeClub, awayClub] = clubs;

  const [{ data: homePlayers }, { data: awayPlayers }] = await Promise.all([
    supabase
      .from('players')
      .select('id, name, position, overall, attack, defense, passing, pace, stamina, is_starter')
      .eq('club_id', homeClub.id),
    supabase
      .from('players')
      .select('id, name, position, overall, attack, defense, passing, pace, stamina, is_starter')
      .eq('club_id', awayClub.id),
  ]);

  const initialState: MatchState = {
    minute: 0,
    status: 'scheduled',
    home: {
      id: homeClub.id,
      name: homeClub.name,
      color: homeClub.primary_color,
      mentality: (homeClub.mentality as Mentality) ?? 'balanced',
      players: (homePlayers ?? []) as SimPlayer[],
      subsUsed: 0,
    },
    away: {
      id: awayClub.id,
      name: awayClub.name,
      color: awayClub.primary_color,
      mentality: (awayClub.mentality as Mentality) ?? 'balanced',
      players: (awayPlayers ?? []) as SimPlayer[],
      subsUsed: 0,
    },
    homeScore: 0,
    awayScore: 0,
    homePossession: 50,
    homeShots: 0,
    awayShots: 0,
    ballX: 50,
    ballY: 50,
    events: [],
    nextEventId: 1,
  };

  return <MatchdayClient initialState={initialState} />;
}

export default function MatchdayPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Live Matchday</h1>
        <p className="text-sm text-zinc-400">
          Interactive match engine preview with 2D highlight pitch, commentary, mentality switches, and live subs.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
            Loading matchday...
          </div>
        }
      >
        <MatchdayLoader />
      </Suspense>
    </div>
  );
}
