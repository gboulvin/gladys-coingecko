# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-01

## [1.1.1] - 2026-12-01

## [1.1.0] - 2026-12-01

### Added

- CoinGecko integration: one device per tracked coin (CoinGecko API id) with its price and its 24 h change, in EUR, USD or GBP, refreshed at a configurable interval (cloud).
- `price_alert` scene trigger, fired once when a coin crosses the configured 24 h threshold (filters: coin, direction).
- `get_price` and `refresh_prices` scene actions, `crypto_prices` dashboard widget, and a "Test CoinGecko" button in the configuration.
- Optional CoinGecko demo API key (secret).
- Descriptions and texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1, unchanged).

### Removed

- The template demo devices (weather station, plug, light, switch, motion sensor, camera) and the Open-Meteo example.

[Unreleased]: https://github.com/gboulvin/gladys-coingecko/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-coingecko/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-coingecko/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/gboulvin/gladys-coingecko/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-coingecko/releases/tag/v1.1.0
