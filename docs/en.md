# CoinGecko

Cryptocurrency prices from CoinGecko, with price alerts.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **CoinGecko** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab:

- **Coins to track**: CoinGecko API ids separated by commas (20 at most), e.g. `bitcoin, ethereum, bitcoin-cash`. The id is in the URL of the coin page on coingecko.com.
- **Currency**: Euro, US dollar or pound sterling.
- **Alert threshold (%)**: Percentage of move over 24 h that fires the _Price alert_ trigger. `0` turns it off.
- **CoinGecko demo API key**: Optional. A free demo key raises the rate limit; leave empty to use the public API.
- **Refresh interval (s)**: How often prices are read (one minute minimum).

The **Test CoinGecko** button checks the connection and names the coin ids CoinGecko does not know.

## Usage

Each coin becomes a device with two features: its **price** and its **change over 24 h** (%). Add them to your dashboards and use them in your scenes. The integration needs Internet access (cloud only) and works in every country.

## Scenes and dashboards

- **Trigger — Price alert**: fires once when a coin crosses the alert threshold over 24 h (filter by coin and by direction, up or down). Variables: name, coin id, direction, price, change over 24 h, currency.
- **Action — Get a coin price**: reads a coin now. Outputs: price, change over 24 h, currency.
- **Action — Refresh all prices**: reads every coin now. Output: number of coins updated.
- **Widget — Crypto prices**: live price tiles (6 coins at most), the currency, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-coingecko/issues).
