# CoinGecko

Kryptowährungskurse von CoinGecko, mit Preisalarmen.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **CoinGecko** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**:

- **Zu beobachtende Coins**: CoinGecko-API-IDs, durch Kommas getrennt (maximal 20), z. B. `bitcoin, ethereum, bitcoin-cash`. Die ID steht in der URL der Coin-Seite auf coingecko.com.
- **Währung**: Euro, US-Dollar oder Pfund Sterling.
- **Alarmschwelle (%)**: Änderung in 24 h, die den Auslöser _Preisalarm_ startet. `0` schaltet ihn aus.
- **CoinGecko-Demo-API-Schlüssel**: Optional. Ein kostenloser Demo-Schlüssel erhöht das Anfragelimit; leer lassen für die öffentliche API.
- **Aktualisierungsintervall (s)**: Wie oft die Kurse gelesen werden (mindestens eine Minute).

Der Knopf **CoinGecko testen** prüft die Verbindung und nennt die IDs, die CoinGecko nicht kennt.

## Verwendung

Jeder Coin wird zu einem Gerät mit zwei Merkmalen: seinem **Kurs** und seiner **Änderung in 24 h** (%). Fügen Sie sie Ihren Dashboards hinzu und nutzen Sie sie in Szenen. Die Integration benötigt Internet (nur Cloud) und funktioniert in allen Ländern.

## Szenen und Dashboards

- **Auslöser — Preisalarm**: startet einmal, wenn ein Coin die Alarmschwelle in 24 h überschreitet (Filter: Coin und Richtung, Anstieg oder Rückgang). Variablen: Name, ID, Richtung, Kurs, Änderung in 24 h, Währung.
- **Aktion — Kurs eines Coins lesen**: liest einen Coin sofort. Ausgaben: Kurs, Änderung in 24 h, Währung.
- **Aktion — Alle Kurse aktualisieren**: liest alle Coins sofort. Ausgabe: Anzahl der aktualisierten Coins.
- **Widget — Kryptokurse**: Live-Kurskacheln (höchstens 6 Coins), die Währung und ein Aktualisieren-Knopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-coingecko/issues).
