'use client';

import { useEffect, useState } from 'react';

type Status = {
  connected: boolean;
  scope?: string;
  hasFit?: boolean;
};

const steps = [
  {
    title: 'Install Google Fit on your phone',
    detail: 'Make sure you can open the app and sign in with the same Google account you’ll use below.',
  },
  {
    title: 'Enable Samsung Health → Google Fit sync',
    detail: 'Open Samsung Health → Settings → Connected Services → Google Fit → Allow.',
  },
  {
    title: 'Connect Google Fit to this app',
    detail: 'Click “Connect Google Fit” and approve access. We only read your data.',
  },
  {
    title: 'Verify data is flowing',
    detail: 'Come back here and click “Check Connection”.',
  },
];

export default function SetupWizard() {
  const [status, setStatus] = useState<Status>({ connected: false });
  const [loading, setLoading] = useState(false);

  const check = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google/status');
      const data = await res.json();
      setStatus(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('connected') === '1') {
      check();
    }
  }, []);

  return (
    <section className="bg-zinc-800/60 border border-zinc-700 rounded-2xl p-6 mb-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Connect Samsung Health → Google Fit</h2>
          <p className="text-zinc-400 text-sm mt-1">Fast, guided setup. Takes ~2 minutes.</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/auth/google/start"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
          >
            Connect Google Fit
          </a>
          <button
            onClick={check}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white text-sm font-medium"
          >
            {loading ? 'Checking…' : 'Check Connection'}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s, i) => (
          <div key={i} className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4">
            <div className="text-xs uppercase tracking-wide text-zinc-500">Step {i + 1}</div>
            <div className="text-zinc-100 font-medium mt-1">{s.title}</div>
            <div className="text-zinc-400 text-sm mt-1">{s.detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className={`h-2 w-2 rounded-full ${status.connected ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
        <div className="text-sm text-zinc-300">
          {status.connected
            ? status.hasFit
              ? 'Connected to Google Fit ✅'
              : 'Connected, but Fit scopes missing ⚠️'
            : 'Not connected yet'}
        </div>
      </div>

      {status.scope && (
        <div className="text-xs text-zinc-500 mt-2">Scopes: {status.scope}</div>
      )}
    </section>
  );
}
