'use client';

import { useEffect, useState } from 'react';

type Status = {
  connected: boolean;
  hasFit?: boolean;
  scope?: string;
};

export default function Dashboard() {
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/auth/google/status');
        const data = await res.json();
        setStatus(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="text-zinc-400">Loading dashboard…</div>
      </div>
    );
  }

  const connected = status?.connected && status?.hasFit;

  if (!connected) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="max-w-5xl mx-auto px-6 py-20">
          <div className="flex items-center gap-4 mb-10">
            <img src="/branding/logo-fiTracker-transparent.png" className="h-12 w-12" alt="FiTracker" />
            <div>
              <div className="text-sm text-emerald-400/80">FiTracker Dashboard</div>
              <h1 className="text-3xl font-semibold">Connect Google Fit to unlock your dashboard</h1>
            </div>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
            <p className="text-zinc-300">
              We only show real data after Google Fit is connected and Samsung Health is syncing into it.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/api/auth/google/start"
                className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
              >
                Connect Google Fit
              </a>
              <a
                href="/"
                className="px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium"
              >
                Back to Home
              </a>
            </div>
            {status?.scope && (
              <div className="text-xs text-zinc-500 mt-4">Scopes: {status.scope}</div>
            )}
          </div>

          <div className="mt-8 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
            <div className="text-sm text-zinc-400">Samsung Health Setup</div>
            <div className="mt-4 grid gap-3 text-zinc-300 text-sm">
              {[
                { icon: '⚙️', title: 'Open Samsung Health', desc: 'Settings → Connected services.' },
                { icon: '✅', title: 'Enable Google Fit', desc: 'Allow permissions for sync.' },
                { icon: '🔄', title: 'Keep Sync Active', desc: 'Let Samsung Health run in the background.' },
                { icon: '📈', title: 'Check Connection', desc: 'Refresh this page after sync.' },
              ].map((s) => (
                <div key={s.title} className="flex items-start gap-3 bg-zinc-950/70 border border-zinc-800 rounded-xl p-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center">{s.icon}</div>
                  <div>
                    <div className="text-zinc-100 font-medium">{s.title}</div>
                    <div className="text-zinc-400 text-xs mt-1">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <img src="/branding/logo-fiTracker-transparent.png" className="h-10 w-10" alt="FiTracker" />
            <div>
              <h1 className="text-2xl font-semibold">FiTracker Dashboard</h1>
              <p className="text-zinc-400 text-sm">Connected to Google Fit</p>
            </div>
          </div>
          <div className="text-zinc-500 text-sm">Last updated: —</div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {['Steps', 'Sleep', 'Heart Rate', 'Calories', 'Stress', 'Hydration'].map((label) => (
            <div key={label} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5">
              <div className="text-zinc-400 text-sm">{label}</div>
              <div className="text-2xl font-semibold mt-2 text-zinc-300">—</div>
              <div className="mt-4 h-2 bg-zinc-800 rounded-full" />
            </div>
          ))}
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
          <div className="text-zinc-300 text-sm">
            Data will appear here as soon as Google Fit finishes syncing from Samsung Health.
          </div>
        </div>
      </div>
    </div>
  );
}
