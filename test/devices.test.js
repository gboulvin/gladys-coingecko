import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  createPoller,
  findCoinByDevice,
  refreshAll,
} from '../src/devices/index.js';
import { coinName } from '../src/devices/coin.js';
import { normalizeConfig } from '../src/config.js';
import { QUOTES, mockCoinGecko } from './helpers.js';

const config = normalizeConfig();

test('one device per configured coin, accepted by Gladys', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, 2);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  assert.equal(new Set(devices.map((d) => d.external_id)).size, 2);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(device.should_poll, true);
    for (const f of device.features) {
      assert.ok(f.name);
      assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('the price unit follows the configured currency', () => {
  const gladys = createFakeGladys();
  const unit = (currency) =>
    buildDiscoveredDevices(gladys, normalizeConfig({ currency }))[0].features[0].unit;
  assert.equal(unit('eur'), 'euro');
  assert.equal(unit('usd'), 'dollar');
  assert.equal(unit('gbp'), 'pound-sterling');
});

test('external ids depend on the coin only, not on the currency or the name', () => {
  const gladys = createFakeGladys();
  const eur = buildDiscoveredDevices(gladys, config)[0].external_id;
  const usd = buildDiscoveredDevices(gladys, normalizeConfig({ currency: 'usd' }))[0].external_id;
  assert.equal(eur, usd);
});

test('coinName makes a readable name from an id', () => {
  assert.equal(coinName('bitcoin-cash'), 'Bitcoin Cash');
});

test('findCoinByDevice routes an external_id back to its coin', () => {
  const gladys = createFakeGladys();
  const [btc] = buildDiscoveredDevices(gladys, config);
  assert.equal(findCoinByDevice(gladys, btc, config), 'bitcoin');
  assert.equal(findCoinByDevice(gladys, { external_id: 'nope' }, config), undefined);
});

test('the poller publishes price and change, one request for all devices', async (t) => {
  const calls = mockCoinGecko(t, QUOTES);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.equal(await pollDevice(gladys, device, config), true);
  }
  assert.equal(calls.length, 1);
  const [btc, eth] = buildDiscoveredDevices(gladys, config);
  assert.equal(gladys.fake.lastState(`${btc.external_id}:price`), 60000);
  assert.equal(gladys.fake.lastState(`${eth.external_id}:change-24h`), -1.23);
});

test('the poller reads at the refresh interval of the config, and retries a failure', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockCoinGecko(t, QUOTES);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const [btc] = buildDiscoveredDevices(gladys, config);
  assert.equal(await pollDevice(gladys, btc, config), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await pollDevice(gladys, btc, config), false, `skipped at ${minute} min`);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await pollDevice(gladys, btc, config), true);

  globalThis.fetch.mock.mockImplementation(async () => {
    throw new Error('network down');
  });
  t.mock.timers.tick(300_000);
  await assert.rejects(pollDevice(gladys, btc, config), /network down/);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: true, json: async () => QUOTES }));
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, btc, config), true, 'not delayed by the failure');
});

test('the poller ignores an unknown device and reports an unknown coin id', async (t) => {
  mockCoinGecko(t, {});
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, config), false);
  const [btc] = buildDiscoveredDevices(gladys, config);
  await assert.rejects(pollDevice(gladys, btc, config), /check the coin id/);
});

test('refreshAll publishes every known coin', async (t) => {
  mockCoinGecko(t, QUOTES);
  const gladys = createFakeGladys();
  const prices = await refreshAll(gladys, config);
  assert.deepEqual(Object.keys(prices), ['bitcoin', 'ethereum']);
  assert.ok(gladys.fake.states.length >= 4);
});
