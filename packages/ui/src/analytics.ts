'use client';

export type ProductEvent = { event: 'tool_run' | 'result_export'; productId: string };
export type AnalyticsAdapter = { track: (event: ProductEvent) => void };

let adapter: AnalyticsAdapter | null = null;

/** Register a future, separately reviewed adapter. No provider is wired by this release. */
export function configureAnalyticsAdapter(next: AnalyticsAdapter | null) {
  adapter = next;
}

/** Disabled by default; sends only a product ID and event name when explicitly enabled and configured. */
export function trackProductEvent(event: ProductEvent): 'disabled' | 'unconfigured' | 'sent' | 'failed' {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== 'true') return 'disabled';
  if (!adapter) return 'unconfigured';
  try { adapter.track(event); return 'sent'; }
  catch { return 'failed'; }
}
