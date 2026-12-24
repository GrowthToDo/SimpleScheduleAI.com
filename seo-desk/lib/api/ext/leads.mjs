// How many website leads came from each source, and how far they got. The lead tracker on this computer
// owns the leads; the desk asks it for its totals and keeps only the counts, never a name or an email.

import { get } from '../kit.mjs';

const TRACKER = () => process.env.SEO_DESK_LEADS_URL || 'http://127.0.0.1:8765/api/results';
const WAIT_MS = 4000;
const count = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

export function makeLeadsRoutes({ fetchImpl = fetch } = {}) {
  async function leads() {
    try {
      const res = await fetchImpl(TRACKER(), { signal: AbortSignal.timeout(WAIT_MS) });
      const web = res.ok ? (await res.json())?.website : null;
      if (!Array.isArray(web?.by_channel)) return { state: 'off' };
      return {
        state: 'ok',
        total: count(web.leads),
        channels: web.by_channel.map((c) => ({
          name: String(c.name ?? '').slice(0, 60),
          leads: count(c.leads),
          qualified: count(c.qualified),
          callHeld: count(c.call_held),
          pilot: count(c.pilot),
          customer: count(c.customer),
        })),
      };
    } catch {
      return { state: 'off' };
    }
  }
  return [get('/api/leads', leads)];
}

export const routes = makeLeadsRoutes();
