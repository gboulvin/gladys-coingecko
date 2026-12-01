import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { PRICES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { ACTIONS } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { QUOTES, mockCoinGecko } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[PRICES_WIDGET];
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test('the content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tiles reference published price features, at most six', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));

  const many = normalizeConfig({ coins: 'a1,a2,a3,a4,a5,a6,a7,a8' });
  const content = await getContent(many);
  assert.equal(content.components.filter((c) => c.device_feature).length, 6);
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the refresh button is handled and answers a short toast', async (t) => {
  mockCoinGecko(t, QUOTES);
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.match(message.en, /^2 price/);
  assert.ok(message.en.length <= 200);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, config }),
    /Unknown/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});

test('the test_api action names the coins CoinGecko does not know', async (t) => {
  mockCoinGecko(t, { bitcoin: { eur: 1 } });
  const message = await ACTIONS.test_api(gladys, { config });
  assert.match(message.en, /ethereum/);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: true, json: async () => QUOTES }));
  assert.match((await ACTIONS.test_api(gladys, { config })).en, /OK: 2/);
});
