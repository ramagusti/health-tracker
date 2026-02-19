import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SECRETS_DIR = path.resolve(process.env.HOME || '', '.openclaw', 'workspace', '.secrets');
const FIT_ENV = path.join(SECRETS_DIR, 'google-fit.env');
const FIT_TOKENS = path.join(SECRETS_DIR, 'google-fit.md');

function readEnv() {
  if (!fs.existsSync(FIT_ENV)) return {} as Record<string, string>;
  const lines = fs.readFileSync(FIT_ENV, 'utf8').split(/\r?\n/).filter(Boolean);
  return Object.fromEntries(lines.map(line => line.split('=')));
}

function extract(label: string, content: string) {
  const re = new RegExp(`\\*\\*${label}:\\*\\*\\s*(.*)`);
  return content.match(re)?.[1]?.trim() || '';
}

function writeTokens(payload: any) {
  const content = `# Google Fit OAuth Tokens\n` +
    `- **Access Token:** ${payload.access_token || ''}\n` +
    `- **Refresh Token:** ${payload.refresh_token || ''}\n` +
    `- **Expires In:** ${payload.expires_in || ''}\n` +
    `- **Scope:** ${payload.scope || ''}\n` +
    `- **Token Type:** ${payload.token_type || ''}\n`;
  fs.writeFileSync(FIT_TOKENS, content, 'utf8');
}

async function refreshAccessToken(refreshToken: string) {
  const env = readEnv();
  const clientId = env.GOOGLE_FIT_CLIENT_ID || process.env.GOOGLE_FIT_CLIENT_ID;
  const clientSecret = env.GOOGLE_FIT_CLIENT_SECRET || process.env.GOOGLE_FIT_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!res.ok) return null;
  const payload = await res.json();
  payload.refresh_token = refreshToken; // keep existing refresh token
  writeTokens(payload);
  return payload.access_token as string;
}

function bucketToDate(ms: number) {
  const d = new Date(ms);
  return d.toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  if (!fs.existsSync(FIT_TOKENS)) {
    return NextResponse.json({ error: 'not_connected' }, { status: 401 });
  }

  const content = fs.readFileSync(FIT_TOKENS, 'utf8');
  const accessToken = extract('Access Token', content);
  const refreshToken = extract('Refresh Token', content);

  let token = accessToken;
  const url = new URL(req.url);
  const startParam = url.searchParams.get('start');
  const endParam = url.searchParams.get('end');
  const range = url.searchParams.get('range') || '7d';
  const now = Date.now();
  let startMs: number;
  let endMs: number;

  if (startParam && endParam) {
    startMs = Number(startParam);
    endMs = Number(endParam);
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || startMs >= endMs) {
      return NextResponse.json({ error: 'invalid_range' }, { status: 400 });
    }
  } else {
    const days = range === '30d' ? 30 : 7;
    startMs = now - days * 24 * 60 * 60 * 1000;
    endMs = now;
  }

  const body = {
    aggregateBy: [
      { dataTypeName: 'com.google.step_count.delta' },
      { dataTypeName: 'com.google.heart_rate.bpm' },
      { dataTypeName: 'com.google.sleep.segment' },
      { dataTypeName: 'com.google.calories.expended' },
      { dataTypeName: 'com.google.weight' },
      { dataTypeName: 'com.google.active_minutes' },
    ],
    bucketByTime: { durationMillis: 24 * 60 * 60 * 1000 },
    startTimeMillis: startMs,
    endTimeMillis: now,
  };

  async function fetchAggregate(tokenToUse: string) {
    const res = await fetch('https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenToUse}`,
      },
      body: JSON.stringify(body),
    });
    return res;
  }

  let res = await fetchAggregate(token);
  if (res.status === 401 && refreshToken) {
    const refreshed = await refreshAccessToken(refreshToken);
    if (refreshed) {
      token = refreshed;
      res = await fetchAggregate(token);
    }
  }

  if (!res.ok) {
    const errorBody = await res.text();
    console.error('Fit API error:', res.status, errorBody);
    return NextResponse.json({ error: 'fit_api_error', details: errorBody.substring(0, 200) }, { status: res.status });
  }

  const data = await res.json();
  const buckets = data.bucket || [];

  const daysData = buckets.map((b: any) => {
    const date = bucketToDate(Number(b.startTimeMillis));
    const datasets = b.dataset || [];

    const val = (idx: number) => datasets[idx]?.point || [];

    const sum = (points: any[], key = 'intVal') => points.reduce((acc, p) => {
      const v = p.value?.[0]?.[key];
      return acc + (typeof v === 'number' ? v : 0);
    }, 0);

    const avg = (points: any[], key = 'fpVal') => {
      const vals = points.map(p => p.value?.[0]?.[key]).filter((v: any) => typeof v === 'number');
      if (!vals.length) return 0;
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };

    const steps = sum(val(0), 'intVal');
    const heartRateAvg = avg(val(1), 'fpVal');

    const sleepPoints = val(2) as any[];
    const sleepMs = sleepPoints.reduce((acc: number, p: any) => acc + (Number(p.endTimeNanos) - Number(p.startTimeNanos)) / 1e6, 0);
    const sleepHours = sleepMs / (1000 * 60 * 60);

    const calories = sum(val(3), 'fpVal');
    const weight = avg(val(4), 'fpVal');
    const activeMinutes = sum(val(5), 'intVal');
    const hasData = Boolean(steps || sleepHours || heartRateAvg || calories || weight || activeMinutes);

    return {
      date,
      steps,
      heartRateAvg: Math.round(heartRateAvg || 0),
      sleepHours: Number(sleepHours.toFixed(1)),
      calories: Math.round(calories || 0),
      weight: Number(weight.toFixed(1)),
      activeMinutes,
      hasData,
    };
  });

  const validDays = daysData.filter((d: any) => d.hasData);

  const avgOf = (k: keyof typeof daysData[0]) => {
    const vals = validDays.map((d: any) => d[k]).filter((v: any) => typeof v === 'number' && !Number.isNaN(v));
    if (!vals.length) return 0;
    return vals.reduce((a: number, b: number) => a + b, 0) / vals.length;
  };

  const averages = {
    steps: Math.round(avgOf('steps')),
    sleepHours: Number(avgOf('sleepHours').toFixed(1)),
    heartRateAvg: Math.round(avgOf('heartRateAvg')),
    calories: Math.round(avgOf('calories')),
    activeMinutes: Math.round(avgOf('activeMinutes')),
    weight: Number(avgOf('weight').toFixed(1)),
  };

  return NextResponse.json({ range, days: daysData, averages });
}
