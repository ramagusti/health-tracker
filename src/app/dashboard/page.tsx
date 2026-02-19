'use client';

import { useEffect, useMemo, useState } from 'react';

type Status = {
  connected: boolean;
  hasFit?: boolean;
  scope?: string;
};

type FitSummary = {
  range: string;
  days: Array<{
    date: string;
    steps: number;
    sleepHours: number;
    heartRateAvg: number;
    calories: number;
    hydration: number;
    activeMinutes: number;
    weight: number;
  }>;
  averages: {
    steps: number;
    sleepHours: number;
    heartRateAvg: number;
    calories: number;
    hydration: number;
    activeMinutes: number;
    weight: number;
  };
};

function useStatus() {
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

  return { status, loading };
}

function useFitSummary(connected: boolean | undefined, range: '7d' | '30d') {
  const [summary, setSummary] = useState<FitSummary | null>(null);

  useEffect(() => {
    if (!connected) return;
    const loadSummary = async () => {
      try {
        const res = await fetch(`/api/fit/summary?range=${range}`);
        if (res.ok) {
          const data = await res.json();
          setSummary(data);
        } else {
          setSummary(null);
        }
      } catch {
        setSummary(null);
      }
    };
    loadSummary();
  }, [connected, range]);

  return summary;
}

function useInsights(summary: FitSummary | null) {
  return useMemo(() => {
    if (!summary || !summary.averages) return ['Connect Google Fit to see personalized insights.'];
    const a = summary.averages;
    const tips: string[] = [];
    if (typeof a.steps === 'number' && a.steps < 7000) tips.push('Increase daily steps to 7–10k for better cardio base.');
    if (typeof a.sleepHours === 'number' && a.sleepHours < 7) tips.push('Sleep is trending low. Aim for 7–8 hours consistently.');
    if (typeof a.heartRateAvg === 'number' && a.heartRateAvg > 85) tips.push('Average heart rate is elevated. Add recovery days and reduce caffeine.');
    if (typeof a.hydration === 'number' && a.hydration < 2000) tips.push('Hydration is below 2L. Add 1–2 extra glasses daily.');
    if (typeof a.activeMinutes === 'number' && a.activeMinutes < 30) tips.push('Try 30 minutes of moderate activity daily.');
    if (!tips.length) tips.push('Great balance this week — keep your routine consistent.');
    return tips;
  }, [summary]);
}

export default function Dashboard() {
  const { status, loading } = useStatus();
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const connected = status?.connected && status?.hasFit;
  const summary = useFitSummary(connected, range);
  const insights = useInsights(summary);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <div className="text-zinc-400">Loading dashboard…</div>
      </div>
    );
  }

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
        <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-10 gap-4">
          <div className="flex items-center gap-4">
            <img src="/branding/logo-fiTracker-transparent.png" className="h-10 w-10" alt="FiTracker" />
            <div>
              <h1 className="text-2xl font-semibold">FiTracker Dashboard</h1>
              <p className="text-zinc-400 text-sm">Connected to Google Fit</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRange('7d')}
              className={`px-3 py-1.5 rounded-full text-xs ${range === '7d' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
            >
              7 days
            </button>
            <button
              onClick={() => setRange('30d')}
              className={`px-3 py-1.5 rounded-full text-xs ${range === '30d' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
            >
              30 days
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {[
            { label: 'Steps', value: summary?.averages?.steps },
            { label: 'Sleep', value: summary?.averages?.sleepHours, suffix: 'h' },
            { label: 'Heart Rate', value: summary?.averages?.heartRateAvg, suffix: ' bpm' },
            { label: 'Calories', value: summary?.averages?.calories },
            { label: 'Hydration', value: summary?.averages?.hydration ? Math.round(summary.averages.hydration / 1000) : null, suffix: 'L' },
            { label: 'Active Minutes', value: summary?.averages?.activeMinutes, suffix: ' min' },
          ].map((card) => {
            const display = card.value != null ? `${typeof card.value === 'number' ? card.value.toLocaleString() : card.value}${card.suffix || ''}` : '—';
            return (
              <div key={card.label} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5">
                <div className="text-zinc-400 text-sm">{card.label}</div>
                <div className="text-2xl font-semibold mt-2 text-zinc-100">{display}</div>
                <div className="mt-4 h-2 bg-zinc-800 rounded-full" />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
            <div className="text-sm text-zinc-400">Weekly Trend</div>
            <div className="mt-4 flex items-end gap-2 h-24">
              {Array.isArray(summary?.days) && summary.days.map((d) => (
                <div key={d.date} className="flex-1">
                  <div
                    className="w-full rounded-md bg-emerald-500/70"
                    style={{ height: `${Math.min(100, Math.round((d.steps || 0) / 10000 * 100))}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 text-xs text-zinc-500">Steps per day</div>
          </div>

          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
            <div className="text-sm text-zinc-400">Insights</div>
            <ul className="mt-4 space-y-2 text-sm text-zinc-300">
              {insights.map((i, idx) => (
                <li key={idx}>• {i}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
          <div className="text-zinc-300 text-sm">
            Data is sourced directly from Google Fit and updates after sync.
          </div>
        </div>
      </div>
    </div>
  );
}
