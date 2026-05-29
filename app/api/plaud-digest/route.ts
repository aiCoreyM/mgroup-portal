import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getRecentRecordingsWithContent } from '@/lib/plaud-api';

export const maxDuration = 300;

const SYSTEM_PROMPT = `You produce a daily signal digest for Corey, a multifamily real estate operator and investor in DFW.
You analyze his Plaud voice recordings and surface what matters most — the highest-signal business moves, personal insights, and force-ranked actions.
Be direct, specific, and urgent. Use his language. This is a reflection and a call to action, not a summary report.`;

const DIGEST_PROMPT = (count: number, text: string) => `Analyze these ${count} recordings and produce a Discord signal digest.

${text}

Format for Discord using **bold**, bullet points, and dividers ━━━━━━━━━━━━━━━━━━━━━━.

Use exactly these sections:

🔥 **BIGGEST BUSINESS SIGNAL**
The single highest-leverage insight or move — what actually changes trajectory.

💡 **BIGGEST PERSONAL SIGNAL**
The most important personal or life signal from today.

⚡ **HIGH-LEVERAGE MOVES**
Top 5 force-ranked actions. Include a deadline for each if one was mentioned.

📋 **MAIN IDEAS**
Key themes across all recordings — business first, then personal.

🎯 **TODAY'S P0s**
Force-ranked must-do actions with deadlines or time context.`;

function chunkMessage(text: string, maxLen = 1900): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let current = '';
  for (const line of text.split('\n')) {
    const candidate = current ? `${current}\n${line}` : line;
    if (candidate.length > maxLen) {
      if (current) chunks.push(current);
      current = line;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function postToDiscord(webhookUrl: string, message: string): Promise<void> {
  const chunks = chunkMessage(message);
  for (let i = 0; i < chunks.length; i++) {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: chunks[i] }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Discord webhook failed (${res.status}): ${body}`);
    }
    if (i < chunks.length - 1) await new Promise(r => setTimeout(r, 500));
  }
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!discordWebhookUrl) {
    return NextResponse.json({ error: 'DISCORD_WEBHOOK_URL is not configured' }, { status: 500 });
  }

  const recordings = await getRecentRecordingsWithContent(12);

  if (recordings.length === 0) {
    return NextResponse.json({ message: 'No recordings in the last 12 hours' });
  }

  const recordingsText = recordings
    .map(
      (r, i) =>
        `## Recording ${i + 1}: ${r.name}\nTime: ${r.startTime} · ${r.durationMinutes} min\n\n${r.content}`
    )
    .join('\n\n---\n\n');

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: DIGEST_PROMPT(recordings.length, recordingsText) }],
  });

  const digest = response.content[0].type === 'text' ? response.content[0].text : '';

  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const fullMessage =
    `**📡 DAILY SIGNAL DIGEST — ${dateStr}**\n` +
    `*${recordings.length} recording${recordings.length !== 1 ? 's' : ''} · last 12 hours · Plaud*\n\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
    digest;

  await postToDiscord(discordWebhookUrl, fullMessage);

  return NextResponse.json({ success: true, recordings: recordings.length });
}
