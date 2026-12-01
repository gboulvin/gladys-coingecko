// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest `key` and
// registered by index.js with `gladys.onSceneAction`. Fields arrive resolved;
// outputs are scalars; a thrown error fails this action only.
//
// The scene TRIGGER (`price_alert`) is fired by the coin devices, see
// src/devices/coin.js. Never fire it from here: a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchPricesCached } from './coingecko.js';
import { findCoinByDevice, refreshAll } from './devices/index.js';
import { publishCoin } from './devices/coin.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read one coin right now (cache bypassed) and hand its quote to the scene.
  async get_price(gladys, { fields, config }) {
    const coinId = findCoinByDevice(gladys, { external_id: fields.coin }, config);
    if (!coinId) {
      throw new Error(`Unknown coin device: ${fields.coin}`);
    }
    logger.info(`Scene action get_price <- ${coinId}`);
    const prices = await fetchPricesCached(config, { force: true });
    await publishCoin(gladys, config, coinId, prices);
    const { price, change24h } = prices[coinId];
    return { price, change_24h: change24h ?? 0, currency: config.currency };
  },

  // Refresh every tracked coin at once.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    const prices = await refreshAll(gladys, config);
    return { updated: Object.keys(prices).length };
  },
};
