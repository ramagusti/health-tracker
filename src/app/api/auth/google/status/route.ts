import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SECRETS_DIR = path.resolve(process.env.HOME || '', '.openclaw', 'workspace', '.secrets');
const FIT_TOKENS = path.join(SECRETS_DIR, 'google-fit.md');

export async function GET() {
  if (!fs.existsSync(FIT_TOKENS)) {
    return NextResponse.json({ connected: false });
  }

  const content = fs.readFileSync(FIT_TOKENS, 'utf8');
  const scopeLine = content.match(/\*\*Scope:\*\*\s*(.*)/)?.[1] || '';
  const hasFit = scopeLine.includes('fitness');

  return NextResponse.json({ connected: true, scope: scopeLine, hasFit });
}
