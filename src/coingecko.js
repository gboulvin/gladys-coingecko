// -----------------------------------------------------------------------------
// CoinGecko API client (public API v3, "simple/price" endpoint).
//
// One request returns every tracked coin, so the N coin devices polled in the
// same minute share it through a short cache instead of sending N requests: the
// free plan is rate-limited (a few dozen calls a minute).
// -----------------------------------------------------------------------------

const API_URL = 'https://api.coingecko.com/api/v3/simple/price';

// Coins are tracked by their CoinGecko API id ("bitcoin", "bitcoin-cash"...).
const COIN_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
export const MAX_COINS = 20;

// How long a fetched answer is reused: longer than the gap between the polls of
// the devices of one tick, shorter than the shortest refresh interval (60 s).
const CACHE_TTL_MS = 30_000;
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Turn the `coins` config text ("Bitcoin, ethereum") into a clean list of
 * unique API ids, capped at MAX_COINS. Invalid entries are dropped.
 */
export function parseCoinIds(text) {
  const ids = String(text ?? '')
    .split(/[\s,;]+/)
    .map((id) => id.trim().toLowerCase())
    .filter((id) => COIN_ID_PATTERN.test(id));
  return [...new Set(ids)].slice(0, MAX_COINS);
}

/**
 * Fetch the price and the 24 h change of the configured coins.
 * Resolves `{ [coinId]: { price, change24h } }`; a coin CoinGecko does not know
 * is simply absent. `change24h` is a percentage, or null when not provided.
 */
export async function fetchPrices(config) {
  const ids = parseCoinIds(config.coins);
  if (ids.length === 0) {
    return {};
  }
  const currency = config.currency;
  const url = new URL(API_URL);
  url.searchParams.set('ids', ids.join(','));
  url.searchParams.set('vs_currencies', currency);
  url.searchParams.set('include_24hr_change', 'true');

  // The key is optional (demo plan) and only ever travels in this header.
  const headers = { accept: 'application/json' };
  if (config.api_key) {
    headers['x-cg-demo-api-key'] = String(config.api_key);
  }
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (response.status === 429) {
    throw new Error('CoinGecko rate limit reached (HTTP 429), retrying at the next poll');
  }
  if (!response.ok) {
    throw new Error(`CoinGecko request failed (HTTP ${response.status})`);
  }
  const body = await response.json();

  const prices = {};
  for (const id of ids) {
    const price = body?.[id]?.[currency];
    if (Number.isFinite(price)) {
      const change = body[id][`${currency}_24h_change`];
      prices[id] = { price, change24h: Number.isFinite(change) ? change : null };
    }
  }
  return prices;
}

/**
 * Same as fetchPrices, reused for 30 s for the same coins and currency.
 * A concurrent call shares the request in flight. `force` skips the cache.
 */
const cache = new Map();
export function fetchPricesCached(config, { force = false } = {}) {
  const key = `${config.currency}|${parseCoinIds(config.coins).join(',')}`;
  const hit = cache.get(key);
  if (!force && hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.promise;
  }
  const promise = fetchPrices(config);
  cache.set(key, { at: Date.now(), promise });
  // A failure must not be served for 30 s.
  promise.catch(() => {
    if (cache.get(key)?.promise === promise) {
      cache.delete(key);
    }
  });
  return promise;
}

export function clearPriceCache() {
  cache.clear();
}
