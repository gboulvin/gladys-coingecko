import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { PRICE_ALERT_TRIGGER } from '../src/devices/coin.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { mockCoinGecko } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ alert_threshold: 10 });
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

async function pollBitcoin(t, change) {
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const [btc] = buildDiscoveredDevices(gladys, config);
  const poll = async (value) => {
    globalThis.fetch.mock.mockImplementation(async () => ({
      ok: true,
      json: async () => ({ bitcoin: { eur: 50000, eur_24h_change: value }, ethereum: {} }),
    }));
    // Each call must reach the API: drop the 30 s cache between polls.
    (await import('../src/coingecko.js')).clearPriceCache();
    t.mock.timers.tick(300_000);
    await pollDevice(gladys, btc, config);
  };
  return { gladys, poll, btc, change };
}

test('price_alert fires once per crossing, never on first sight, with declared data', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockCoinGecko(t, {});
  const { gladys, poll, btc } = await pollBitcoin(t);

  await poll(15); // first sight, already past the threshold: recorded only
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await poll(3); // back under the threshold
  await poll(12); // crossing up
  assert.equal(gladys.fake.sceneEvents.length, 1);
  await poll(14); // still up: no new event
  assert.equal(gladys.fake.sceneEvents.length, 1);
  await poll(-11); // crossing down
  assert.equal(gladys.fake.sceneEvents.length, 2);

  const event = gladys.fake.sceneEvents[0];
  assert.equal(event.key, PRICE_ALERT_TRIGGER);
  const trigger = declaration('scene_triggers', PRICE_ALERT_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(event.data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object');
  }
  assert.equal(event.data.device, btc.external_id);
  assert.equal(event.data.direction, 'up');
  assert.equal(gladys.fake.sceneEvents[1].data.direction, 'down');
});

test('a zero threshold turns the alert off', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockCoinGecko(t, {});
  const gladys = createFakeGladys();
  const off = normalizeConfig({ alert_threshold: 0 });
  const pollDevice = createPoller();
  const [btc] = buildDiscoveredDevices(gladys, off);
  for (const value of [1, 50, 1, 50]) {
    globalThis.fetch.mock.mockImplementation(async () => ({
      ok: true,
      json: async () => ({ bitcoin: { eur: 1, eur_24h_change: value } }),
    }));
    (await import('../src/coingecko.js')).clearPriceCache();
    t.mock.timers.tick(300_000);
    await pollDevice(gladys, btc, off);
  }
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('get_price returns the declared outputs for the chosen coin', async (t) => {
  mockCoinGecko(t, { bitcoin: { eur: 50000, eur_24h_change: 1.5 }, ethereum: { eur: 1 } });
  const gladys = createFakeGladys();
  const [btc] = buildDiscoveredDevices(gladys, config);
  const outputs = await SCENE_ACTIONS.get_price(gladys, {
    fields: { coin: btc.external_id },
    config,
  });
  assert.deepEqual(outputs, { price: 50000, change_24h: 1.5, currency: 'eur' });
  const declared = keysOf(declaration('scene_actions', 'get_price').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), [...declared].sort());
});

test('get_price fails on a device that is not a tracked coin', async (t) => {
  mockCoinGecko(t, {});
  await assert.rejects(
    SCENE_ACTIONS.get_price(createFakeGladys(), { fields: { coin: 'nope' }, config }),
    /Unknown coin device/,
  );
});

test('refresh_prices reports how many coins were updated', async (t) => {
  mockCoinGecko(t, { bitcoin: { eur: 1 }, ethereum: { eur: 2 } });
  const outputs = await SCENE_ACTIONS.refresh_prices(createFakeGladys(), { config });
  assert.deepEqual(outputs, { updated: 2 });
  assert.deepEqual(
    Object.keys(outputs),
    keysOf(declaration('scene_actions', 'refresh_prices').outputs),
  );
});
