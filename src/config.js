// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides the defaults and
// normalizes the received object, so the rest of the code never meets
// `undefined`.
// -----------------------------------------------------------------------------

// Fiat currencies offered in the manifest: the ones the SDK has a unit for.
export const CURRENCIES = ['eur', 'usd', 'gbp'];

// MUST stay consistent with the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  coins: 'bitcoin,ethereum',
  currency: 'eur',
  // Percentage of 24 h move above which the `price_alert` trigger fires; 0 = off.
  alert_threshold: 10,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const currency = String(raw.currency ?? DEFAULT_CONFIG.currency).toLowerCase();
  const threshold = Number(raw.alert_threshold ?? DEFAULT_CONFIG.alert_threshold);
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    coins: String(raw.coins ?? DEFAULT_CONFIG.coins),
    currency: CURRENCIES.includes(currency) ? currency : DEFAULT_CONFIG.currency,
    alert_threshold: Number.isFinite(threshold) && threshold >= 0 ? threshold : 0,
    poll_frequency: Number.isFinite(frequency)
      ? Math.max(60, frequency)
      : DEFAULT_CONFIG.poll_frequency,
  };
}
