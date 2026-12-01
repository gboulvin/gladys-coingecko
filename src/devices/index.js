// -----------------------------------------------------------------------------
// Device registry. The devices are DYNAMIC: one `coin` device per CoinGecko id
// listed in the `coins` config, so the list follows the configuration.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { fetchPricesCached, parseCoinIds } from '../coingecko.js';
import { DEVICE_TYPE, PRICE_ALERT_TRIGGER, buildDevice, publishCoin, pollCoin } from './coin.js';

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [PRICE_ALERT_TRIGGER];

/** Build the discovery payload for Gladys (one device per configured coin). */
export function buildDiscoveredDevices(gladys, config) {
  return parseCoinIds(config.coins).map((coinId) => buildDevice(gladys, config, coinId));
}

/** Coin id of a device, from its external_id (undefined when not tracked). */
export function findCoinByDevice(gladys, device, config) {
  return parseCoinIds(config.coins).find(
    (coinId) => gladys.externalIds(DEVICE_TYPE, coinId).device === device.external_id,
  );
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the coin at the refresh interval the
 * user chose (`poll_frequency`, in seconds), by skipping the minute polls in
 * between. Resolves `true` when read, `false` when skipped. A read that throws
 * is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const coinId = findCoinByDevice(gladys, device, config);
    if (!coinId) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await pollCoin(gladys, config, coinId);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/**
 * Fetch fresh prices (cache bypassed), publish every tracked coin and resolve
 * the quotes. Used by the `refresh` surfaces: scene action, widget, config
 * action. Coins CoinGecko does not know are skipped.
 */
export async function refreshAll(gladys, config) {
  const prices = await fetchPricesCached(config, { force: true });
  for (const coinId of Object.keys(prices)) {
    await publishCoin(gladys, config, coinId, prices);
  }
  return prices;
}
