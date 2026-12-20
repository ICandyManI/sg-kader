# SG Spielerliste – Kaderplanung Jugend

Spielgemeinschaft aus **Vilslern**, **Baierbach** und **Neufraunhofen**.
Die App nutzen nur die Jugendleiter.

## 1. Fachliche Regeln

- 7 Jugenden (A–G), jede umfasst 2 Jahrgänge. Stichtag ist der 1. Januar.
- Die Jahrgänge rechnet die App aus der Saison aus (Startjahr der Saison minus 18/17 = A-Jugend, minus 16/15 = B-Jugend usw.; G-Jugend = U7 und jünger).

| Jugend | Klasse | 2026/27 | 2027/28 |
|---|---|---|---|
| A | U19/U18 | 2008/2009 | 2009/2010 |
| B | U17/U16 | 2010/2011 | 2011/2012 |
| C | U15/U14 | 2012/2013 | 2013/2014 |
| D | U13/U12 | 2014/2015 | 2015/2016 |
| E | U11/U10 | 2016/2017 | 2017/2018 |
| F | U9/U8 | 2018/2019 | 2019/2020 |
| G | U7 und jünger | ab 2020 | ab 2021 |

- Die App schlägt die Jugend nach Jahrgang vor. Man kann einen Spieler aber manuell anders zuordnen (hochgemeldet, Mädchen in jüngerer Jugend). Die App zeigt dann einen Hinweis, sperrt die Zuordnung aber nicht.
- Pro Saison und Jugend kann ein Spieler nur in einem Kader stehen.

## 2. Datenmodell

| Tabelle | Felder |
|---|---|
| **Verein** | id, name (Vilslern / Baierbach / Neufraunhofen), kuerzel, farbe |
| **Benutzer** | id, verein_id, benutzername, passwort_hash (ein Login pro Verein) |
| **Spieler** | id, vorname, nachname, geburtsdatum, geschlecht, passnummer (eindeutig), verein_id, handynr, position, bemerkung, aktiv |
| **Saison** | id, bezeichnung („2026/27“), startjahr |
| **Kaderplatz** | id, saison_id, jugend (A–G), spieler_id, status (fest / fraglich / Probetraining / Abgang), bemerkung |
| **Änderungslog** | wer (Verein), wann, was – damit nachvollziehbar ist, welcher Verein etwas geändert hat |

Positionen: Tor, Abwehr, Mittelfeld, Sturm (Auswahlliste)

## 3. Ansichten

1. **Login**: Vereinsauswahl + Passwort
2. **Gesamtübersicht Spieler**: Name, Geburtsdatum, Alter, Jahrgang, Passnummer, Verein, Position, HandyNr, eingeplante Jugend (in der gewählten Saison). Suche, Filter (Verein, Jahrgang, Jugend, „nicht eingeplant“), Sortierung, Spieler anlegen/bearbeiten/deaktivieren.
3. **Jugendübersicht**: oben ein **Saison-Umschalter** (◀ 2025/26 | **2026/27** | 2027/28 ▶) für Vergangenheit und Zukunft. Eine Karte pro Jugend mit Spielern, Anzahl, Aufteilung nach Verein und Warnungen.
4. **Kaderplanung je Jugend**: links die passenden, noch nicht eingeplanten Spieler, rechts der Kader mit Status. Zukünftige Saisons kann man frei planen. Vergangene Saisons sind standardmäßig nur lesbar (mit Schalter „Bearbeiten“).
5. **Saison anlegen**: Neue Saison erstellen, optional mit Vorschlag: Alle Spieler werden nach Jahrgang automatisch der passenden Jugend zugeordnet.
6. **Import**: CSV/Excel-Import der bestehenden Spielerliste (später)
7. Optional: Export Kader als PDF/Excel

## 4. Technik

Muss sowohl auf dem Home Server als auch in der Cloud laufen. Deshalb wählen wir keinen Anbieter, der uns festlegt:

- **Next.js + TypeScript + Tailwind** (Frontend + API in einem Projekt, läuft auch auf dem Handy)
- **SQLite + Prisma 7** (Datenbankdatei `data/sg-kader.db`; Backup = Datei kopieren; Umstieg auf PostgreSQL später möglich)
- **Login**: eigene Session-Logins (3 Vereins-Accounts, Passwörter gehasht)
- **Docker Compose** (App + Datenbank) → läuft so auf dem Home Server
- Cloud-Alternative: Vercel + Neon/Supabase-Postgres (kostenlos), gleicher Code

## 5. Datenschutz

- Daten von Minderjährigen inkl. Handynummer → App nur mit Login erreichbar, HTTPS Pflicht
- Home Server: Zugang über Reverse Proxy mit TLS (z. B. Caddy) oder nur per VPN
- Regelmäßige Datenbank-Backups
- Kurz mit den Vereinsvorständen abstimmen

## 6. Umsetzung in Schritten

1. Projekt aufsetzen (Next.js, Prisma, Postgres per Docker)
2. Datenbankschema + Startdaten (3 Vereine, 3 Logins, Saisons)
3. Login
4. Gesamtübersicht Spieler (CRUD)
5. Saison-Logik + Jugendübersicht mit Saison-Umschalter
6. Kaderplanung je Jugend
7. Import der bestehenden Spielerliste
8. Docker-Setup fürs Hosting, Backup

## 7. Offene Punkte

- Darf jeder Verein alle Spieler bearbeiten oder nur die eigenen? (Vorschlag: alle sehen alles, alle dürfen alles bearbeiten, Änderungen werden protokolliert)
- Kann es pro Jugend mehrere Mannschaften geben (z. B. D1/D2)? (Vorschlag: vorerst nein, später erweiterbar)
- Hosting-Entscheidung (Home Server oder Cloud)
