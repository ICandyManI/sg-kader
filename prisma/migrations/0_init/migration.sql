-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Verein" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "kuerzel" TEXT NOT NULL,
    "farbe" TEXT NOT NULL,

    CONSTRAINT "Verein_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Benutzer" (
    "id" SERIAL NOT NULL,
    "benutzername" TEXT NOT NULL,
    "passwortHash" TEXT NOT NULL,
    "vereinId" INTEGER NOT NULL,
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Benutzer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Spieler" (
    "id" SERIAL NOT NULL,
    "vorname" TEXT NOT NULL,
    "nachname" TEXT NOT NULL,
    "geburtsdatum" TIMESTAMP(3) NOT NULL,
    "geschlecht" TEXT NOT NULL,
    "passnummer" TEXT,
    "nationalitaet" TEXT,
    "spielrechtAb" TEXT,
    "handynr" TEXT,
    "position" TEXT,
    "bemerkung" TEXT,
    "kommentar" TEXT,
    "aktiv" BOOLEAN NOT NULL DEFAULT true,
    "vereinId" INTEGER NOT NULL,
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "geaendertAm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Spieler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Saison" (
    "id" SERIAL NOT NULL,
    "bezeichnung" TEXT NOT NULL,
    "startjahr" INTEGER NOT NULL,

    CONSTRAINT "Saison_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kaderplatz" (
    "id" SERIAL NOT NULL,
    "saisonId" INTEGER NOT NULL,
    "jugend" TEXT NOT NULL,
    "spielerId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'fest',
    "bemerkung" TEXT,

    CONSTRAINT "Kaderplatz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aenderungslog" (
    "id" SERIAL NOT NULL,
    "zeit" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verein" TEXT NOT NULL,
    "aktion" TEXT NOT NULL,
    "details" TEXT,

    CONSTRAINT "Aenderungslog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Verein_name_key" ON "Verein"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Verein_kuerzel_key" ON "Verein"("kuerzel");

-- CreateIndex
CREATE UNIQUE INDEX "Benutzer_benutzername_key" ON "Benutzer"("benutzername");

-- CreateIndex
CREATE UNIQUE INDEX "Spieler_passnummer_key" ON "Spieler"("passnummer");

-- CreateIndex
CREATE UNIQUE INDEX "Saison_bezeichnung_key" ON "Saison"("bezeichnung");

-- CreateIndex
CREATE UNIQUE INDEX "Saison_startjahr_key" ON "Saison"("startjahr");

-- CreateIndex
CREATE UNIQUE INDEX "Kaderplatz_saisonId_spielerId_key" ON "Kaderplatz"("saisonId", "spielerId");

-- AddForeignKey
ALTER TABLE "Benutzer" ADD CONSTRAINT "Benutzer_vereinId_fkey" FOREIGN KEY ("vereinId") REFERENCES "Verein"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Spieler" ADD CONSTRAINT "Spieler_vereinId_fkey" FOREIGN KEY ("vereinId") REFERENCES "Verein"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kaderplatz" ADD CONSTRAINT "Kaderplatz_saisonId_fkey" FOREIGN KEY ("saisonId") REFERENCES "Saison"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Kaderplatz" ADD CONSTRAINT "Kaderplatz_spielerId_fkey" FOREIGN KEY ("spielerId") REFERENCES "Spieler"("id") ON DELETE CASCADE ON UPDATE CASCADE;
