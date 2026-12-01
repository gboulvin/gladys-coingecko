// -----------------------------------------------------------------------------
// Manifest actions (buttons of the Configuration screen), keyed by `key`.
// The resolved message is displayed under the button, a thrown error too.
// -----------------------------------------------------------------------------

import { fetchPricesCached, parseCoinIds } from './coingecko.js';

export const ACTIONS = {
  // Live request to CoinGecko with the current config: tells which coin ids it
  // does not know, the most common mistake.
  async test_api(_gladys, { config }) {
    const ids = parseCoinIds(config.coins);
    const prices = await fetchPricesCached(config, { force: true });
    const unknown = ids.filter((id) => !prices[id]);
    if (unknown.length > 0) {
      const list = unknown.join(', ');
      return {
        en: `CoinGecko answered, but does not know: ${list}.`,
        fr: `CoinGecko répond, mais ne connaît pas : ${list}.`,
        de: `CoinGecko antwortet, kennt aber nicht: ${list}.`,
        es: `CoinGecko responde, pero no conoce: ${list}.`,
      };
    }
    const count = ids.length;
    return {
      en: `CoinGecko OK: ${count} coin(s) found.`,
      fr: `CoinGecko OK : ${count} crypto(s) trouvée(s).`,
      de: `CoinGecko OK: ${count} Coin(s) gefunden.`,
      es: `CoinGecko OK: ${count} cripto(s) encontrada(s).`,
    };
  },
};
