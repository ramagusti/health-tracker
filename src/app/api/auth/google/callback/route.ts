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

function writeTokens(payload: any) {
  const content = `# Google Fit OAuth Tokens\n` +
    `- **Access Token:** ${payload.access_token || ''}\n` +
    `- **Refresh Token:** ${payload.refresh_token || ''}\n` +
    `- **Expires In:** ${payload.expires_in || ''}\n` +
    `- **Scope:** ${payload.scope || ''}\n` +
    `- **Token Type:** ${payload.token_type || ''}\n`;
  fs.writeFileSync(FIT_TOKENS, content, 'utf8');
}

export async function GET(req: Request) {
  const env = readEnv();
  const clientId = env.GOOGLE_FIT_CLIENT_ID || process.env.GOOGLE_FIT_CLIENT_ID;
  const clientSecret = env.GOOGLE_FIT_CLIENT_SECRET || process.env.GOOGLE_FIT_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Missing GOOGLE_FIT_CLIENT_ID/SECRET' }, { status: 500 });
  }

  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = req.headers.get('cookie')?.match(/fit_oauth_state=([^;]+)/)?.[1];

  if (!code || !state || !cookieState || state !== cookieState) {
    return NextResponse.json({ error: 'Invalid state or missing code' }, { status: 400 });
  }

  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const origin = host ? `${proto}://${host}` : url.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    const errorText = await tokenRes.text();
    return NextResponse.json({ error: 'Token exchange failed', details: errorText }, { status: 500 });
  }

  const payload = await tokenRes.json();
  writeTokens(payload);

  return NextResponse.redirect(`${origin}/?connected=1`);
}
