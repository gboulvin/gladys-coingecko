import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchPrices, fetchPricesCached, parseCoinIds } from '../src/coingecko.js';
import { normalizeConfig } from '../src/config.js';
import { QUOTES, mockCoinGecko } from './helpers.js';

test('parseCoinIds cleans, dedupes and drops invalid ids', () => {
  assert.deepEqual(parseCoinIds(' Bitcoin, ethereum;bitcoin  bad/id '), ['bitcoin', 'ethereum']);
  assert.deepEqual(parseCoinIds(undefined), []);
  assert.equal(parseCoinIds(Array.from({ length: 30 }, (_, i) => `c${i}`).join(',')).length, 20);
});

test('fetchPrices asks one request for all coins and parses the answer', async (t) => {
  const calls = mockCoinGecko(t, QUOTES);
  const prices = await fetchPrices(normalizeConfig());
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.searchParams.get('ids'), 'bitcoin,ethereum');
  assert.equal(calls[0].url.searchParams.get('vs_currencies'), 'eur');
  assert.deepEqual(prices.bitcoin, { price: 60000, change24h: 2.5 });
  assert.equal(calls[0].options.headers['x-cg-demo-api-key'], undefined);
});

test('fetchPrices sends the optional demo key as a header only', async (t) => {
  const calls = mockCoinGecko(t, QUOTES);
  await fetchPrices(normalizeConfig({ api_key: 'secret-key' }));
  assert.equal(calls[0].options.headers['x-cg-demo-api-key'], 'secret-key');
  assert.ok(!calls[0].url.href.includes('secret-key'));
});

test('fetchPrices omits an unknown coin and tolerates a missing change', async (t) => {
  mockCoinGecko(t, { bitcoin: { eur: 1 } });
  const prices = await fetchPrices(normalizeConfig());
  assert.deepEqual(prices, { bitcoin: { price: 1, change24h: null } });
});

test('fetchPrices explains a rate limit and an HTTP error', async (t) => {
  mockCoinGecko(t, {}, { status: 429 });
  await assert.rejects(fetchPrices(normalizeConfig()), /rate limit/);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 500 }));
  await assert.rejects(fetchPrices(normalizeConfig()), /HTTP 500/);
});

test('fetchPricesCached shares one request, unless forced, and does not cache failures', async (t) => {
  const calls = mockCoinGecko(t, QUOTES);
  const config = normalizeConfig();
  await Promise.all([fetchPricesCached(config), fetchPricesCached(config)]);
  assert.equal(calls.length, 1);
  await fetchPricesCached(config, { force: true });
  assert.equal(calls.length, 2);

  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 500 }));
  const other = normalizeConfig({ currency: 'usd' });
  await assert.rejects(fetchPricesCached(other));
  await assert.rejects(fetchPricesCached(other));
  assert.equal(globalThis.fetch.mock.callCount(), 4, 'a failure is retried, not served from cache');
});
