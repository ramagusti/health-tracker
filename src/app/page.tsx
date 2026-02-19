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
  { title: 'Install Google Fit', desc: 'Get the app on your phone and sign in.', icon: '📲' },
  { title: 'Enable Sync', desc: 'Samsung Health → Connected services → Google Fit.', icon: '🔗' },
  { title: 'Connect FiTracker', desc: 'Authorize Google Fit read‑only access.', icon: '🛡️' },
  { title: 'See your dashboard', desc: 'Your metrics appear automatically after sync.', icon: '📊' },
];

const LOGIN_MODAL = {
  title: 'Sign in with Google',
  body: 'Sign in to access your dashboard and connect Google Fit. This is required before we can show any data.',
};

type Status = {
  connected: boolean;
  hasFit?: boolean;
  scope?: string;
};

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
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
      <section className="relative overflow-hidden min-h-[85vh]">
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
        <div className="relative max-w-6xl mx-auto px-6 py-28">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-semibold leading-tight">
              FiTracker turns your watch data into a premium health showcase.
            </h1>
            <p className="text-zinc-300 mt-5 text-lg">
              A product‑grade dashboard for real Google Fit data — built for clarity, accuracy, and daily momentum.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  window.location.href = '/dashboard';
                }}
                className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
              >
                Connect Google Fit
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="px-5 py-3 rounded-lg bg-zinc-900/70 hover:bg-zinc-900 text-white text-sm font-semibold"
              >
                Samsung Health Setup
              </button>
            </div>
            <div className="mt-5 text-xs text-amber-200/80">
              By connecting, you grant FiTracker read‑only access to Google Fit data. We never write or modify your data.
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid gap-10 md:grid-cols-2 items-center">
          <div className="grid gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-zinc-400 mt-2 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8">
            <div className="text-sm text-zinc-400">Preview</div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                { label: 'Steps', value: '8,420' },
                { label: 'Sleep', value: '7.2h' },
                { label: 'Heart Rate', value: '72 bpm' },
                { label: 'Calories', value: '2,180' },
              ].map((item) => (
                <div key={item.label} className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
                  <div className="text-xs text-zinc-500">{item.label}</div>
                  <div className="text-lg mt-2 text-zinc-100">{item.value}</div>
                  <div className="mt-3 h-1.5 bg-emerald-500/50 rounded-full" />
                </div>
              ))}
            </div>
            <div className="mt-6 bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
              <div className="text-xs text-zinc-500">Preview Insight</div>
              <div className="text-sm text-zinc-300 mt-2">Sleep improved this week. Keep your bedtime consistent.</div>
            </div>
            <div className="text-xs text-zinc-500 mt-4">
              Actual values appear only after Google Fit sync is complete.
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <div>
            <div className="text-emerald-400 text-xs uppercase tracking-widest">How it works</div>
            <h2 className="text-3xl font-semibold mt-3">A four‑step setup that stays out of your way.</h2>
            <p className="text-zinc-400 mt-4">
              We guide users through the Samsung Health sync once, then the dashboard stays current automatically.
            </p>
            <div className="mt-6 grid gap-4">
              {steps.map((step, i) => (
                <div key={step.title} className="flex items-start gap-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4">
                  <div className="h-10 w-10 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-lg">
                    {step.icon}
                  </div>
                  <div>
                    <div className="text-sm uppercase tracking-widest text-zinc-500">Step {i + 1}</div>
                    <div className="text-zinc-100 font-medium mt-1">{step.title}</div>
                    <div className="text-zinc-400 text-sm mt-1">{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <a
                href="/dashboard"
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium"
              >
                Go to Dashboard
              </a>
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500/20 via-transparent to-zinc-950 border border-zinc-800 rounded-3xl p-6">
            <div className="text-sm text-zinc-400">Sync Status</div>
            <div className="mt-4 grid gap-4">
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-zinc-500">Google Fit</div>
                <div className="text-sm mt-2 text-zinc-300">{connected ? 'Connected' : 'Not connected'}</div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4">
                <div className="text-xs text-zinc-500">Samsung Health Sync</div>
                <div className="text-sm mt-2 text-zinc-300">Enable in Samsung Health settings</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-semibold">Ready to connect?</h3>
            <p className="text-zinc-400 mt-1">Start with Google Fit. We’ll guide you through the rest.</p>
          </div>
          <button
            onClick={() => {
              if (status?.connected) {
                window.location.href = '/dashboard';
              } else {
                setShowLogin(true);
              }
            }}
            className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            Connect Google Fit
          </button>
        </div>
      </section>

      <footer className="text-center text-zinc-500 text-xs py-8 border-t border-zinc-900">
        FiTracker • Data sourced from Google Fit after user consent
      </footer>

      {showLogin && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{LOGIN_MODAL.title}</h3>
              <button onClick={() => setShowLogin(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <p className="text-sm text-zinc-300 mt-3">{LOGIN_MODAL.body}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowLogin(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm"
              >
                Cancel
              </button>
              <a
                href="/api/auth/google/start"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm"
              >
                Sign in with Google
              </a>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Samsung Health → Google Fit</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-white">✕</button>
            </div>
            <div className="mt-4 grid gap-3 text-zinc-300 text-sm">
              {[
                { icon: '⚙️', title: 'Open Samsung Health', desc: 'Settings → Connected services.' },
                { icon: '✅', title: 'Enable Google Fit', desc: 'Allow permissions for sync.' },
                { icon: '🔄', title: 'Keep Sync Active', desc: 'Let Samsung Health run in the background.' },
                { icon: '📈', title: 'Verify on FiTracker', desc: 'Go to dashboard and check connection.' },
              ].map((s) => (
                <div key={s.title} className="flex items-start gap-3 bg-zinc-900/60 border border-zinc-800 rounded-xl p-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center">{s.icon}</div>
                  <div>
                    <div className="text-zinc-100 font-medium">{s.title}</div>
                    <div className="text-zinc-400 text-xs mt-1">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.location.href = '/dashboard';
                }}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
