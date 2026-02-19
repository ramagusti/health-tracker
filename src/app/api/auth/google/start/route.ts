import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const SECRETS_DIR = path.resolve(process.env.HOME || '', '.openclaw', 'workspace', '.secrets');
const FIT_ENV = path.join(SECRETS_DIR, 'google-fit.env');

function readEnv() {
  if (!fs.existsSync(FIT_ENV)) return {} as Record<string, string>;
  const lines = fs.readFileSync(FIT_ENV, 'utf8').split(/\r?\n/).filter(Boolean);
  return Object.fromEntries(lines.map(line => line.split('=')));
}

export async function GET(req: Request) {
  const env = readEnv();
  const clientId = env.GOOGLE_FIT_CLIENT_ID || process.env.GOOGLE_FIT_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json({ error: 'Missing GOOGLE_FIT_CLIENT_ID' }, { status: 500 });
  }

  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const origin = host ? `${proto}://${host}` : new URL(req.url).origin;
  const redirectUri = `${origin}/api/auth/google/callback`;
  const state = crypto.randomBytes(16).toString('hex');

  const scopes = [
    'https://www.googleapis.com/auth/fitness.activity.read',
    'https://www.googleapis.com/auth/fitness.sleep.read',
    'https://www.googleapis.com/auth/fitness.heart_rate.read',
    'https://www.googleapis.com/auth/fitness.body.read',
    'https://www.googleapis.com/auth/fitness.location.read',
  ];

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', scopes.join(' '));
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');
  authUrl.searchParams.set('include_granted_scopes', 'true');
  authUrl.searchParams.set('state', state);

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set('fit_oauth_state', state, { httpOnly: true, sameSite: 'lax' });
  return res;
}
