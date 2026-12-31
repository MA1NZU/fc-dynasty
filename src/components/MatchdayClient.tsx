'use client';

import { useEffect, useState } from 'react';
import {
  applySubstitution,
  MatchState,
  Mentality,
  SimPlayer,
  simulateMinute,
} from '@/lib/matchEngine';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';

const MENTALITIES: { value: Mentality; label: string }[] = [
  { value: 'defensive', label: 'Defensive' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'attacking', label: 'Attacking' },
  { value: 'high_press', label: 'High Press' },
];

export function MatchdayClient({ initialState }: { initialState: MatchState }) {
  const [match, setMatch] = useState<MatchState>(initialState);
  const [running, setRunning] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);
  const [subOut, setSubOut] = useState<string>('');
  const [subIn, setSubIn] = useState<string>('');

  useEffect(() => {
    if (!running || match.status === 'finished') return;
    const timer = setInterval(() => {
      setMatch((prev) => {
        const next = simulateMinute(prev);
        if (next.status === 'halftime' || next.status === 'finished') {
          setRunning(false);
        }
        return next;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [running, speedMs, match.status]);

  const starters = match.home.players.filter((p) => p.is_starter);
  const bench = match.home.players.filter((p) => !p.is_starter);

  function handleMentality(mentality: Mentality) {
    setMatch((prev) => ({
      ...prev,
      home: { ...prev.home, mentality },
      events: [
        {
          id: prev.nextEventId,
          minute: prev.minute,
          type: 'commentary',
          teamId: prev.home.id,
          description: `${prev.minute}' — Tactical tweak: ${prev.home.name} switch to ${mentality.replace('_', ' ')}.`,
          ballX: prev.ballX,
          ballY: prev.ballY,
        },
        ...prev.events,
      ],
      nextEventId: prev.nextEventId + 1,
    }));
  }

  function handleSub() {
    if (!subOut || !subIn) return;
    setMatch((prev) => applySubstitution(prev, 'home', subOut, subIn));
    setSubOut('');
    setSubIn('');
  }

  function resetMatch() {
    setRunning(false);
    setMatch(initialState);
  }

  return (
    <div className="space-y-6">
      {/* Scoreboard */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 flex items-center justify-end gap-3">
            <span className="font-bold text-base md:text-lg text-white">{match.home.name}</span>
            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: match.home.color }} />
          </div>

          <div className="text-center px-5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 min-w-[130px]">
            <div className="text-2xl md:text-3xl font-mono font-bold text-white">
              {match.homeScore} - {match.awayScore}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-emerald-400">
              {match.status === 'finished'
                ? 'Full Time'
                : match.status === 'halftime'
                ? 'Half Time'
                : `${match.minute}'`}
            </div>
          </div>

          <div className="flex-1 flex items-center justify-start gap-3">
            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: match.away.color }} />
            <span className="font-bold text-base md:text-lg text-white">{match.away.name}</span>
          </div>
        </div>

        {/* Possession bar */}
        <div className="mt-4 max-w-md mx-auto space-y-1">
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Possession {match.homePossession}%</span>
            <span>
              Shots {match.homeShots} - {match.awayShots}
            </span>
            <span>{100 - match.homePossession}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-800 overflow-hidden flex">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${match.homePossession}%`, backgroundColor: match.home.color }}
            />
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${100 - match.homePossession}%`, backgroundColor: match.away.color }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            disabled={match.status === 'finished'}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-4 py-2 text-sm font-medium text-white transition"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? 'Pause' : match.minute === 0 ? 'Kickoff' : 'Resume'}
          </button>

          <button
            onClick={() => setSpeedMs((s) => (s === 650 ? 200 : 650))}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-sm text-zinc-200 transition"
          >
            <FastForward className="h-4 w-4" />
            {speedMs === 200 ? 'Fast' : 'Normal'}
          </button>

          <button
            onClick={resetMatch}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-sm text-zinc-200 transition"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Pitch + Commentary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* 2D Highlight Pitch */}
          <div className="relative rounded-xl border border-emerald-900/70 bg-emerald-950/60 aspect-[16/10] overflow-hidden p-3">
            <svg viewBox="0 0 100 62" className="w-full h-full">
              {/* Pitch markings */}
              <rect x="1" y="1" width="98" height="60" fill="none" stroke="#10b981" strokeOpacity="0.4" strokeWidth="0.6" />
              <line x1="50" y1="1" x2="50" y2="61" stroke="#10b981" strokeOpacity="0.4" strokeWidth="0.5" />
              <circle cx="50" cy="31" r="8" fill="none" stroke="#10b981" strokeOpacity="0.4" strokeWidth="0.5" />
              <rect x="1" y="15" width="14" height="32" fill="none" stroke="#10b981" strokeOpacity="0.4" strokeWidth="0.5" />
              <rect x="85" y="15" width="14" height="32" fill="none" stroke="#10b981" strokeOpacity="0.4" strokeWidth="0.5" />

              {/* Home shape dots */}
              {[
                [8, 31], [22, 14], [22, 26], [22, 36], [22, 48],
                [38, 18], [38, 31], [38, 44], [54, 18], [54, 31], [54, 44],
              ].map(([x, y], i) => (
                <circle
                  key={`h-${i}`}
                  cx={x + (match.ballX - 50) * 0.25}
                  cy={y}
                  r="1.9"
                  fill={match.home.color}
                  stroke="#fff"
                  strokeWidth="0.4"
                  className="transition-all duration-500"
                />
              ))}

              {/* Away shape dots */}
              {[
                [92, 31], [78, 14], [78, 26], [78, 36], [78, 48],
                [62, 18], [62, 31], [62, 44], [46, 18], [46, 31], [46, 44],
              ].map(([x, y], i) => (
                <circle
                  key={`a-${i}`}
                  cx={x + (match.ballX - 50) * 0.25}
                  cy={y}
                  r="1.9"
                  fill={match.away.color}
                  stroke="#fff"
                  strokeWidth="0.4"
                  className="transition-all duration-500"
                />
              ))}

              {/* Ball */}
              <circle
                cx={Math.max(2, Math.min(98, match.ballX))}
                cy={Math.max(2, Math.min(60, (match.ballY / 100) * 62))}
                r="1.4"
                fill="#ffffff"
                stroke="#000000"
                strokeWidth="0.4"
                className="transition-all duration-500"
              />
            </svg>
          </div>

          {/* Live Tactics & Subs Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Live Mentality ({match.home.name})</h3>
              <div className="grid grid-cols-2 gap-2">
                {MENTALITIES.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => handleMentality(m.value)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium border transition ${
                      match.home.mentality === m.value
                        ? 'bg-emerald-950 border-emerald-700 text-emerald-300'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Substitutions ({match.home.subsUsed}/5 used)
              </h3>
              <select
                value={subOut}
                onChange={(e) => setSubOut(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-200"
              >
                <option value="">Player off (Starter)...</option>
                {starters.map((p: SimPlayer) => (
                  <option key={p.id} value={p.id}>
                    {p.position} — {p.name} ({Math.round(p.stamina)}% stam)
                  </option>
                ))}
              </select>
              <select
                value={subIn}
                onChange={(e) => setSubIn(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-200"
              >
                <option value="">Player on (Bench)...</option>
                {bench.map((p: SimPlayer) => (
                  <option key={p.id} value={p.id}>
                    {p.position} — {p.name} (OVR {p.overall})
                  </option>
                ))}
              </select>
              <button
                onClick={handleSub}
                disabled={!subOut || !subIn || match.home.subsUsed >= 5}
                className="w-full rounded-lg bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 py-2 text-xs font-semibold transition"
              >
                Make Substitution
              </button>
            </div>
          </div>
        </div>

        {/* Live Commentary Feed */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col max-h-[520px]">
          <h3 className="text-sm font-semibold text-white pb-3 border-b border-zinc-800">
            Live Commentary
          </h3>
          <div className="mt-3 space-y-2 overflow-y-auto flex-1 pr-1">
            {match.events.length === 0 && (
              <p className="text-xs text-zinc-500">Press Kickoff to start the match simulation.</p>
            )}
            {match.events.map((ev) => (
              <div
                key={ev.id}
                className={`rounded-lg px-3 py-2 text-xs border ${
                  ev.type === 'goal'
                    ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200 font-semibold'
                    : ev.type === 'yellow_card'
                    ? 'bg-amber-950/50 border-amber-800 text-amber-200'
                    : ev.type === 'sub'
                    ? 'bg-blue-950/50 border-blue-800 text-blue-200'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300'
                }`}
              >
                {ev.description}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
