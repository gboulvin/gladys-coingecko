import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces numeric strings', () => {
  const config = normalizeConfig({
    coins: 'dogecoin',
    currency: 'USD',
    alert_threshold: '5',
    poll_frequency: '600',
  });
  assert.equal(config.coins, 'dogecoin');
  assert.equal(config.currency, 'usd');
  assert.equal(config.alert_threshold, 5);
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back on an unsupported currency and clamps the interval', () => {
  assert.equal(normalizeConfig({ currency: 'xxx' }).currency, 'eur');
  assert.equal(normalizeConfig({ poll_frequency: 5 }).poll_frequency, 60);
  assert.equal(normalizeConfig({ alert_threshold: -3 }).alert_threshold, 0);
});
