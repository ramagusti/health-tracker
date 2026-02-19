import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SECRETS_DIR = path.resolve(process.env.HOME || '', '.openclaw', 'workspace', '.secrets');
const FIT_TOKENS = path.join(SECRETS_DIR, 'google-fit.md');

function extract(label: string, content: string) {
  const re = new RegExp(`\\*\\*${label}:\\*\\*\\s*(.*)`);
  return content.match(re)?.[1]?.trim() || '';
}

export async function GET() {
  if (!fs.existsSync(FIT_TOKENS)) {
    return NextResponse.json({ connected: false });
  }

  const content = fs.readFileSync(FIT_TOKENS, 'utf8');
  const accessToken = extract('Access Token', content);
  const scopeLine = extract('Scope', content);
  const hasFit = scopeLine.includes('fitness');

  if (!accessToken) {
    return NextResponse.json({ connected: false, scope: scopeLine, hasFit });
  }

  try {
    const info = await fetch(`https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`);
    if (!info.ok) {
      return NextResponse.json({ connected: false, scope: scopeLine, hasFit });
    }
    return NextResponse.json({ connected: true, scope: scopeLine, hasFit });
  } catch {
    return NextResponse.json({ connected: false, scope: scopeLine, hasFit });
  }
}
