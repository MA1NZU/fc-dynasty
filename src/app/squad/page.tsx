import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';

type Player = {
  id: string;
  name: string;
  position: string;
  age: number;
  overall: number;
  stamina: number;
  is_starter: boolean;
};

async function SquadRoster() {
  const { data: club } = await supabase
    .from('clubs')
    .select('id, name, formation, mentality, budget')
    .limit(1)
    .single();

  if (!club) {
    return <p className="text-sm text-zinc-400">No clubs found yet.</p>;
  }

  const { data: players, error } = await supabase
    .from('players')
    .select('id, name, position, age, overall, stamina, is_starter')
    .eq('club_id', club.id)
    .order('is_starter', { ascending: false })
    .order('overall', { ascending: false });

  if (error) {
    return (
      <div className="rounded-lg border border-red-900 bg-red-950/50 p-4 text-sm text-red-300">
        Error loading players: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div>
          <h2 className="font-semibold text-white">{club.name}</h2>
          <p className="text-xs text-zinc-400 capitalize">
            Formation: {club.formation} • Mentality: {club.mentality}
          </p>
        </div>
        <div className="text-sm font-mono text-emerald-400">
          Budget: ${Number(club.budget).toLocaleString()}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-900 text-xs uppercase text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3 text-center">Age</th>
              <th className="px-4 py-3 text-center">OVR</th>
              <th className="px-4 py-3 text-center">Stamina</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {(players as Player[] | null)?.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-800/40 transition">
                <td className="px-4 py-2.5">
                  <span
                    className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${
                      p.is_starter
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {p.is_starter ? 'XI' : 'Sub'}
                  </span>
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-zinc-300">{p.position}</td>
                <td className="px-4 py-2.5 font-medium text-white">{p.name}</td>
                <td className="px-4 py-2.5 text-center text-zinc-300">{p.age}</td>
                <td className="px-4 py-2.5 text-center font-bold text-white">{p.overall}</td>
                <td className="px-4 py-2.5 text-center text-emerald-400">{p.stamina}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SquadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Squad</h1>
        <p className="text-sm text-zinc-400">Preview roster (club claiming & login coming next)</p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
            Loading squad...
          </div>
        }
      >
        <SquadRoster />
      </Suspense>
    </div>
  );
}
