'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Club = {
  id: string;
  name: string;
  primary_color: string;
  points: number;
  gf: number;
  ga: number;
  owner_id: string | null;
};

export default function ClaimClubPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [myClub, setMyClub] = useState<Club | null>(null);
  const [botClubs, setBotClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  async function loadData() {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setUserId(user?.id ?? null);

    if (user) {
      const { data: owned } = await supabase
        .from('clubs')
        .select('id, name, primary_color, points, gf, ga, owner_id')
        .eq('owner_id', user.id)
        .maybeSingle();
      setMyClub(owned ?? null);
    }

    const { data: bots } = await supabase
      .from('clubs')
      .select('id, name, primary_color, points, gf, ga, owner_id')
      .is('owner_id', null)
      .order('points', { ascending: true })
      .order('gf', { ascending: true });

    setBotClubs((bots as Club[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function claimClub(clubId: string, clubName: string) {
    if (!userId) return;
    setStatus('');

    const { error } = await supabase
      .from('clubs')
      .update({ owner_id: userId })
      .eq('id', clubId)
      .is('owner_id', null);

    if (error) {
      setStatus(`Could not claim club: ${error.message}`);
      return;
    }

    setStatus(`You are now the manager of ${clubName}!`);
    await loadData();
  }

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading available clubs...</p>;
  }

  if (!userId) {
    return (
      <div className="max-w-lg rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">Sign in required</h1>
        <p className="text-sm text-zinc-400">Sign in first to claim a club in the league.</p>
        <Link
          href="/login"
          className="inline-block rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  if (myClub) {
    return (
      <div className="max-w-lg rounded-xl border border-emerald-800/70 bg-emerald-950/30 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span
            className="h-4 w-4 rounded-full"
            style={{ backgroundColor: myClub.primary_color }}
          />
          <h1 className="text-xl font-bold text-white">{myClub.name}</h1>
        </div>
        <p className="text-sm text-zinc-300">
          You already manage this club. Head to your squad to check your players and tactics.
        </p>
        <div className="flex gap-3">
          <Link
            href="/squad"
            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white"
          >
            Open My Squad
          </Link>
          <Link
            href="/league"
            className="rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200"
          >
            League Table
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Claim Your Club</h1>
        <p className="text-sm text-zinc-400">
          Available bot clubs are listed from the bottom up so new managers start fairly.
        </p>
      </div>

      {status && (
        <div className="rounded-lg border border-emerald-800 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-300">
          {status}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {botClubs.map((club) => (
          <div
            key={club.id}
            className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-4 w-4 rounded-full shrink-0"
                style={{ backgroundColor: club.primary_color }}
              />
              <div>
                <p className="font-semibold text-white">{club.name}</p>
                <p className="text-xs text-zinc-400">
                  {club.points} pts • GD {club.gf - club.ga}
                </p>
              </div>
            </div>
            <button
              onClick={() => claimClub(club.id, club.name)}
              className="rounded-lg bg-zinc-100 hover:bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 transition"
            >
              Take Over
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
