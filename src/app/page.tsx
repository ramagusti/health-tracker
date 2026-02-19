'use client';

import { useEffect, useState } from 'react';

const features = [
  {
    title: 'Samsung Health → Google Fit in minutes',
    desc: 'Guided setup with clear steps so users can connect once and forget it.',
  },
  {
    title: 'Clean, premium dashboard',
    desc: 'No clutter. Just the metrics that matter, presented with clarity.',
  },
  {
    title: 'Built for accuracy',
    desc: 'We only display real Google Fit data — never dummy values.',
  },
];

const steps = [
  'Install Google Fit on your phone.',
  'Enable Samsung Health → Google Fit sync.',
  'Connect Google Fit to FiTracker.',
  'Watch your dashboard populate automatically.',
];

type Status = {
  connected: boolean;
  hasFit?: boolean;
  scope?: string;
};

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onScroll = () => setOffset(window.scrollY * 0.25);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/auth/google/status');
        const data = await res.json();
        setStatus(data);
      } catch {
        setStatus(null);
      }
    };
    load();
  }, []);

  const connected = status?.connected && status?.hasFit;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="sticky top-0 z-40 backdrop-blur border-b border-zinc-900/80 bg-zinc-950/70">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/branding/logo-fiTracker-transparent.png" className="h-9 w-9" alt="FiTracker" />
            <div className="text-lg font-semibold">FiTracker</div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/dashboard" className="text-sm text-zinc-300 hover:text-white">Dashboard</a>
            <a
              href="/api/auth/google/start"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
            >
              {connected ? 'Re-connect Google Fit' : 'Connect Google Fit'}
            </a>
          </div>
        </div>
      </div>

      <section className="relative overflow-hidden min-h-[70vh]">
        <div
          className="absolute inset-0 parallax-bg"
          style={{
            backgroundImage: "url('/branding/hero-fiTracker.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translate3d(0, ${offset}px, 0)`,
            filter: 'brightness(0.6) saturate(1.1)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/30 via-zinc-950/70 to-zinc-950" />
        <div className="relative max-w-6xl mx-auto px-6 py-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-300/80 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
              Samsung Health → Google Fit
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold mt-5 leading-tight">
              A premium health dashboard built on real Google Fit data.
            </h1>
            <p className="text-zinc-300 mt-4 text-lg">
              FiTracker bridges Samsung Health to Google Fit and presents your metrics in a clean, professional dashboard.
              No fluff. No fake data.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/api/auth/google/start"
                className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
              >
                Connect Google Fit
              </a>
              <button
                onClick={() => setShowModal(true)}
                className="px-5 py-3 rounded-lg bg-zinc-900/70 hover:bg-zinc-900 text-white text-sm font-semibold"
              >
                Samsung Health Setup
              </button>
            </div>
            <div className="mt-4 text-xs text-amber-200/80">
              By connecting, you grant FiTracker read‑only access to Google Fit data. We never write or modify your data.
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="text-zinc-400 mt-2 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-4 space-y-3 text-zinc-300">
              {steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="h-7 w-7 rounded-full bg-emerald-500/20 text-emerald-300 text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex gap-3">
              <a
                href="/dashboard"
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium"
              >
                Go to Dashboard
              </a>
            </div>
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
            <div className="text-sm text-zinc-400">Preview</div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {['Steps', 'Sleep', 'Heart Rate', 'Calories'].map((label) => (
                <div key={label} className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
                  <div className="text-xs text-zinc-500">{label}</div>
                  <div className="text-lg mt-2 text-zinc-300">—</div>
                  <div className="mt-3 h-1.5 bg-zinc-800 rounded-full" />
                </div>
              ))}
            </div>
            <div className="text-xs text-zinc-500 mt-4">
              Actual values appear only after Google Fit sync is complete.
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-semibold">Ready to connect?</h3>
            <p className="text-zinc-400 mt-1">Start with Google Fit. We’ll guide you through the rest.</p>
          </div>
          <a
            href="/api/auth/google/start"
            className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            Connect Google Fit
          </a>
        </div>
      </section>

      <footer className="text-center text-zinc-500 text-xs py-8 border-t border-zinc-900">
        FiTracker • Data sourced from Google Fit after user consent
      </footer>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Samsung Health → Google Fit</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <ol className="mt-4 space-y-3 text-zinc-300 text-sm">
              <li>1. Open Samsung Health → Settings → Connected services.</li>
              <li>2. Choose Google Fit → Allow permissions.</li>
              <li>3. Keep Samsung Health running in background for sync.</li>
              <li>4. Return to FiTracker and click “Check Connection”.</li>
            </ol>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm"
              >
                Close
              </button>
              <a
                href="/api/auth/google/start"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm"
              >
                Connect Google Fit
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
