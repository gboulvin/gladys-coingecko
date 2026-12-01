// -----------------------------------------------------------------------------
// Device type: COIN. One device per tracked cryptocurrency, with two read-only
// features: its price in the configured currency and its 24 h change (%).
//
// Also fires the `price_alert` scene trigger when the 24 h move crosses the
// configured threshold. State vs event: the price stays a feature published
// with `publishState`; the event says "this coin just moved by X %".
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchPricesCached } from '../coingecko.js';

export const DEVICE_TYPE = 'coin';

const logger = createLogger({ name: DEVICE_TYPE });

// Scene trigger key, as declared in the manifest. Keys are forever.
export const PRICE_ALERT_TRIGGER = 'price_alert';

// Feature keys, kept in one place so discovery and polling always agree.
export const FEATURE = { PRICE: 'price', CHANGE_24H: 'change-24h' };

const CURRENCY_UNITS = {
  eur: DEVICE_FEATURE_UNITS.EURO,
  usd: DEVICE_FEATURE_UNITS.DOLLAR,
  gbp: DEVICE_FEATURE_UNITS.POUND_STERLING,
};

// "bitcoin-cash" -> "Bitcoin Cash": the simple/price endpoint gives no name.
export function coinName(coinId) {
  return coinId
    .split(/[-._]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

// Direction of the last alert per coin, to fire on the TRANSITION only. In
// memory: after a restart a coin already past the threshold is recorded
// without firing, so a restart never replays an alert.
const alertState = new Map();

export function resetAlertState() {
  alertState.clear();
}

export function buildDevice(gladys, config, coinId) {
  const ids = gladys.externalIds(DEVICE_TYPE, coinId);
  return {
    name: coinName(coinId),
    external_id: ids.device,
    // Polled every minute by Gladys; the user's own interval is applied by the
    // poll dispatcher (createPoller in ./index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Price',
        external_id: ids.feature(FEATURE.PRICE),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: CURRENCY_UNITS[config.currency],
        min: 0,
        max: 100_000_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Change over 24 h',
        external_id: ids.feature(FEATURE.CHANGE_24H),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: -100,
        max: 100_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/**
 * Publish the states of one coin from a `fetchPrices` result, and fire the
 * `price_alert` trigger when the 24 h move crosses the threshold.
 * Throws when CoinGecko does not know the coin id.
 */
export async function publishCoin(gladys, config, coinId, prices) {
  const quote = prices[coinId];
  if (!quote) {
    throw new Error(`CoinGecko returned no price for "${coinId}": check the coin id`);
  }
  const ids = gladys.externalIds(DEVICE_TYPE, coinId);
  const states = [{ device_feature_external_id: ids.feature(FEATURE.PRICE), state: quote.price }];
  if (quote.change24h !== null) {
    states.push({
      device_feature_external_id: ids.feature(FEATURE.CHANGE_24H),
      state: Number(quote.change24h.toFixed(2)),
    });
  }
  await gladys.publishStates(states);
  await checkAlert(gladys, config, coinId, quote);
}

async function checkAlert(gladys, config, coinId, { price, change24h }) {
  const threshold = config.alert_threshold;
  if (threshold <= 0 || change24h === null) {
    alertState.delete(coinId);
    return;
  }
  let direction = null;
  if (change24h >= threshold) direction = 'up';
  else if (change24h <= -threshold) direction = 'down';

  const known = alertState.has(coinId);
  const before = alertState.get(coinId) ?? null;
  alertState.set(coinId, direction);
  // Nothing to say: back under the threshold, first sight, or already alerted.
  if (!direction || !known || before === direction) {
    return;
  }
  logger.info(`Price alert: ${coinId} ${direction} (${change24h.toFixed(1)} %)`);
  // `data` is flat; only the keys declared in the trigger `fields` and
  // `variables` are kept by the core.
  await gladys.publishSceneEvent(PRICE_ALERT_TRIGGER, {
    device: gladys.externalIds(DEVICE_TYPE, coinId).device,
    direction,
    coin: coinId,
    name: coinName(coinId),
    price,
    change_24h: Number(change24h.toFixed(2)),
    currency: config.currency,
  });
}

export async function pollCoin(gladys, config, coinId) {
  logger.info(`Polling ${coinId}...`);
  const prices = await fetchPricesCached(config);
  await publishCoin(gladys, config, coinId, prices);
}
