import { NextResponse } from 'next/server';

const supportedCurrencies = new Set(['AUD', 'USD', 'CNY', 'EUR', 'GBP', 'JPY', 'NZD', 'CAD', 'SGD']);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const from = url.searchParams.get('from')?.toUpperCase() ?? '';
  const to = url.searchParams.get('to')?.toUpperCase() ?? '';

  if (!supportedCurrencies.has(from) || !supportedCurrencies.has(to) || from === to) {
    return NextResponse.json({ error: 'Unsupported currency pair.' }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}?providers=ECB`,
      { headers: { Accept: 'application/json' } },
    );

    if (!response.ok) {
      throw new Error(`Frankfurter returned ${response.status}`);
    }

    const data = await response.json() as { date?: unknown; rate?: unknown };
    if (typeof data.date !== 'string' || typeof data.rate !== 'number' || !Number.isFinite(data.rate) || data.rate <= 0) {
      throw new Error('Frankfurter returned an invalid rate.');
    }

    return NextResponse.json(
      { date: data.date, base: from, quote: to, rate: data.rate },
      { headers: { 'Cache-Control': 'public, max-age=900, s-maxage=1800' } },
    );
  } catch {
    return NextResponse.json(
      { error: 'The latest reference rate is temporarily unavailable.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
