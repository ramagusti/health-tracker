'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

type Status = {
  connected: boolean;
  hasFit?: boolean;
  scope?: string;
};

type FitDay = {
  date: string;
  steps: number;
  sleepHours: number;
  heartRateAvg: number;
  calories: number;
  activeMinutes: number;
  weight: number;
  hasData: boolean;
};

type FitSummary = {
  range: string;
  days: FitDay[];
  averages: {
    steps: number;
    sleepHours: number;
    heartRateAvg: number;
    calories: number;
    activeMinutes: number;
    weight: number;
  };
};

const useStatus = () => {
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
};

const useInsights = (summary: FitSummary | null) =>
  useMemo(() => {
    if (!summary) return ['Connect Google Fit to see personalized insights.'];
    const { averages } = summary;
    const hints: string[] = [];
    if (typeof averages.steps === 'number' && averages.steps < 7000) hints.push('Increase daily steps to 7–10k for better cardio base.');
    if (typeof averages.sleepHours === 'number' && averages.sleepHours < 7) hints.push('Sleep is trending low. Aim for 7–8 hours consistently.');
    if (typeof averages.heartRateAvg === 'number' && averages.heartRateAvg > 85) hints.push('Average heart rate is elevated. Add recovery days and reduce caffeine.');
    if (typeof averages.activeMinutes === 'number' && averages.activeMinutes < 30) hints.push('Try 30 minutes of moderate activity daily.');
    if (typeof averages.weight === 'number' && averages.weight > 0) hints.push(`Weight steady at ${averages.weight.toFixed(1)} kg — good baseline.`);
    if (!hints.length) hints.push('Great balance this week — keep your routine consistent.');
    return hints;
  }, [summary]);

export default function Dashboard() {
  const { status, loading } = useStatus();
  const connected = status?.connected && status?.hasFit;
  const [summary, setSummary] = useState<FitSummary | null>(null);
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [rangeMode, setRangeMode] = useState<'preset' | 'custom'>('preset');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [loadingRange, setLoadingRange] = useState(false);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [importFile, setImportFile] = useState<string>('');
  const insights = useInsights(summary);

  const fetchSummary = useCallback(async () => {
    if (!connected) return;
    setLoadingRange(true);
    setRangeError(null);
    let targetUrl = `/api/fit/summary?range=${range}`;

    if (rangeMode === 'custom') {
      if (!customStart || !customEnd) {
        setRangeError('Pick both start and end dates.');
        setLoadingRange(false);
        return;
      }
      const startMs = new Date(customStart).getTime();
      const endMs = new Date(customEnd).getTime();
      if (Number.isNaN(startMs) || Number.isNaN(endMs) || startMs >= endMs) {
        setRangeError('Ensure start is before end.');
        setLoadingRange(false);
        return;
      }
      targetUrl = `/api/fit/summary?start=${startMs}&end=${endMs}`;
    }

    try {
      const res = await fetch(targetUrl);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setRangeError(body?.error || 'Unable to load data');
        setSummary(null);
        return;
      }
      const data = await res.json();
      setSummary(data);
    } catch (error) {
      setRangeError('Unable to reach the Fit API.');
      setSummary(null);
    } finally {
      setLoadingRange(false);
    }
  }, [connected, range, rangeMode, customStart, customEnd]);

  useEffect(() => {
    fetchSummary();
  }, [connected, fetchSummary]);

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

          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 animate-levitate">
            <p className="text-zinc-300">
              We only surface real metrics after your Google Fit account is connected and Samsung Health is syncing.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/api/auth/google/start"
                className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition"
              >
                Connect Google Fit
              </a>
              <a
                href="/"
                className="px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium transition"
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

  const daysWithData = summary?.days?.filter((d) => d.hasData) ?? [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/branding/logo-fiTracker-transparent.png" className="h-10 w-10" alt="FiTracker" />
            <div>
              <h1 className="text-2xl font-semibold">FiTracker Dashboard</h1>
              <p className="text-zinc-400 text-sm">Connected to Google Fit</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setRangeMode('preset'); setRange('7d'); }}
              className={`px-3 py-1.5 rounded-full text-xs transition ${rangeMode === 'preset' && range === '7d' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
            >
              7 days
            </button>
            <button
              onClick={() => { setRangeMode('preset'); setRange('30d'); }}
              className={`px-3 py-1.5 rounded-full text-xs transition ${rangeMode === 'preset' && range === '30d' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
            >
              30 days
            </button>
            <button
              onClick={() => setRangeMode('custom')}
              className={`px-3 py-1.5 rounded-full text-xs transition ${rangeMode === 'custom' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}
            >
              Custom
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[
            { label: 'Steps', value: summary?.averages?.steps },
            { label: 'Sleep', value: summary?.averages?.sleepHours, suffix: 'h' },
            { label: 'Heart Rate', value: summary?.averages?.heartRateAvg, suffix: ' bpm' },
            { label: 'Calories', value: summary?.averages?.calories },
            { label: 'Active Minutes', value: summary?.averages?.activeMinutes, suffix: ' min' },
            { label: 'Weight', value: summary?.averages?.weight, suffix: ' kg' },
          ].map((card) => {
            const display = card.value != null ? `${typeof card.value === 'number' ? card.value.toLocaleString(undefined, { maximumFractionDigits: card.label === 'Weight' ? 1 : 0 }) : card.value}${card.suffix || ''}` : '—';
            return (
              <div key={card.label} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 animate-levitate">
                <div className="text-zinc-400 text-sm">{card.label}</div>
                <div className="text-2xl font-semibold mt-2 text-zinc-100">{display}</div>
                <div className="mt-4 h-2 bg-zinc-800 rounded-full" />
              </div>
            );
          })}
        </div>

        <div className="relative bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
          {loadingRange && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400 mb-4">
            <span>Time range:</span>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                disabled={rangeMode !== 'custom'}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
              />
              <span>—</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                disabled={rangeMode !== 'custom'}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs"
              />
              {rangeMode === 'custom' && (
                <button
                  onClick={fetchSummary}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs text-white"
                  disabled={loadingRange}
                >
                  Apply
                </button>
              )}
            </div>
          </div>
          {rangeError && <div className="text-rose-400 text-xs mb-2">{rangeError}</div>}
          <div className="mt-4 flex items-end gap-2 h-24">
            {daysWithData.length === 0 ? (
              <div className="text-zinc-500">No data yet for this range.</div>
            ) : (
              daysWithData.map((d) => (
                <div key={d.date} className="flex-1">
                  <div
                    className="w-full rounded-md bg-emerald-500/70"
                    style={{ height: `${Math.min(100, Math.round((d.steps || 0) / 10000 * 100))}%` }}
                  />
                </div>
              ))
            )}
          </div>
          <div className="text-xs text-zinc-500 mt-3">Steps per day (only populated dates shown)</div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-zinc-400">Insights</div>
              <img src="/branding/insight-illustration-transparent.png" className="h-12 w-12" alt="Insights" />
            </div>
            <ul className="space-y-3 text-sm text-zinc-300">
              {insights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 animate-levitate">
                  <span className="h-7 w-7 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-xs">{idx + 1}</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-emerald-500/20 via-transparent to-zinc-950 border border-zinc-800 rounded-3xl p-6 flex flex-col gap-4">
            <div className="text-sm text-zinc-400">Import data</div>
            <img src="/branding/import-illustration-transparent.png" className="w-full rounded-2xl shadow-xl animate-levitate" alt="Import illustration" />
            <div className="text-sm text-zinc-300">
              Bring in exported Samsung Health or Google Fit files. Drop a `.zip`, `.json`, or `.csv` to preview its structure before we wire native sync.
            </div>
            <label className="flex flex-col gap-2 text-xs text-zinc-300">
              <span>Import file</span>
              <input
                type="file"
                accept=".zip,.json,.csv"
                onChange={(e) => setImportFile(e.target.files?.[0]?.name || '')}
                className="cursor-pointer text-xs text-zinc-300"
              />
            </label>
            {importFile && <div className="text-xs text-zinc-400">Selected: {importFile}</div>}
            <button className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm text-white">
              Upload (coming soon)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
