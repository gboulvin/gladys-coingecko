// Shared test helpers: a CoinGecko answer without any network access.
import { clearPriceCache } from '../src/coingecko.js';
import { resetAlertState } from '../src/devices/coin.js';

export function mockCoinGecko(t, body, { status = 200 } = {}) {
  clearPriceCache();
  resetAlertState();
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url: new URL(url), options });
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  });
  return calls;
}

export const QUOTES = {
  bitcoin: { eur: 60000, eur_24h_change: 2.5 },
  ethereum: { eur: 3000.5, eur_24h_change: -1.234 },
};
