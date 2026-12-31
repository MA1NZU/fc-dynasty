export default function MatchdayPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Live Matchday</h1>
        <p className="text-sm text-zinc-400">
          Daily 10-minute live kickoffs with commentary, 2D pitch highlights, and live subs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/60 aspect-video flex items-center justify-center text-sm text-zinc-400">
          2D Highlight Pitch Canvas — coming next
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm text-zinc-400">
          Live Commentary Feed &amp; Sub Controls will stream here via Supabase Realtime.
        </div>
      </div>
    </div>
  );
}
