// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`). The content is declarative: the core
// renders it with its own theme and translations.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { buildDiscoveredDevices, refreshAll } from './devices/index.js';
import { FEATURE } from './devices/coin.js';
import { parseCoinIds } from './coingecko.js';

const logger = createLogger({ name: 'widgets' });

// Widget key, as declared in the manifest `widgets` field.
export const PRICES_WIDGET = 'crypto_prices';

const ACTIONS = { REFRESH: 'refresh' };

// The content budget allows 6 tiles.
const MAX_TILES = 6;

const CURRENCY_LABELS = { eur: 'EUR (€)', usd: 'USD ($)', gbp: 'GBP (£)' };

export const WIDGETS = {
  [PRICES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${PRICES_WIDGET}`);
      const devices = buildDiscoveredDevices(gladys, config);
      return {
        // Tiles are live (device-bound); only the status rows are computed.
        ttl_seconds: 300,
        components: [
          ...devices.slice(0, MAX_TILES).map((device) => ({
            type: 'value',
            label: device.name,
            icon: 'trending-up',
            device_feature: device.features.find((f) => f.external_id.endsWith(`:${FEATURE.PRICE}`))
              .external_id,
          })),
          {
            type: 'status',
            items: [
              {
                label: { en: 'Currency', fr: 'Devise', de: 'Währung', es: 'Moneda' },
                icon: 'dollar-sign',
                value: CURRENCY_LABELS[config.currency],
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Tracked coins',
                  fr: 'Cryptos suivies',
                  de: 'Beobachtete Coins',
                  es: 'Criptos seguidas',
                },
                icon: 'list',
                value: parseCoinIds(config.coins).length,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PRICES_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const prices = await refreshAll(gladys, config);
        const count = Object.keys(prices).length;
        return {
          en: `${count} price(s) updated.`,
          fr: `${count} cours mis à jour.`,
          de: `${count} Kurs(e) aktualisiert.`,
          es: `${count} precio(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
