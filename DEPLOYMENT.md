# Deployment: Vercel + Neon

## 1. Neon (Datenbank)

1. Auf https://neon.tech mit dem GitHub-Konto anmelden.
2. **New Project**: Name `sg-kader`, Postgres-Version Standard, Region **AWS Europe Central 1 (Frankfurt)**.
3. Im Projekt-Dashboard auf **Connect** klicken:
   - Schalter **Connection pooling AN** → Adresse kopieren = `DATABASE_URL`
   - Schalter **Connection pooling AUS** → Adresse kopieren = `DIRECT_URL`
4. Beide Adressen in die Datei `.env` im Projektordner eintragen (nicht in den Chat).

## 2. Daten übernehmen (macht Claude)

```
npx prisma migrate deploy
npm run uebernahme
```

Überträgt Vereine, Logins (bisherige Passwörter bleiben gültig), Saisons, Spieler, Kader und Änderungslog aus `data/sqlite-alt.db`.

## 3. GitHub

1. Auf https://github.com/new ein **privates** Repository `sg-kader` anlegen (ohne README, ohne .gitignore).
2. Code hochladen (macht Claude, sobald die Adresse bekannt ist):
   ```
   git remote add origin https://github.com/<konto>/sg-kader.git
   git push -u origin main
   ```

## 4. Vercel

1. Auf https://vercel.com mit dem GitHub-Konto anmelden.
2. **Add New → Project** → Repository `sg-kader` importieren.
3. **Environment Variables** eintragen: `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET` (Werte aus `.env`).
4. **Deploy**.
5. Danach unter **Settings → Functions → Function Region** auf **Frankfurt (fra1)** stellen und neu deployen.

Jeder spätere `git push` auf `main` wird automatisch veröffentlicht. Datenbank-Migrationen laufen dabei mit (`vercel-build`).

## 5. Nach dem Livegang

- Login aller drei Vereine testen.
- Jeder Verein ändert sein Passwort über **Passwort ändern** in der Kopfzeile.
- `data/zugangsdaten.txt` löschen.
