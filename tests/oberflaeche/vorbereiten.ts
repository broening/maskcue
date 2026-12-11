// Gemeinsame Vorbereitung: frische Beispiel-Einstellungen vom Ersatz-Motor,
// leere Seite, deutsche Texte. Läuft vor jedem Test.
import { afterEach, beforeEach, vi } from "vitest";
import { api } from "../../src/api";
import { spracheSetzen } from "../../src/i18n";
import { seitenHoererLeeren, z } from "../../src/zustand";
import type { Status } from "../../src/typen";

// jsdom kennt matchMedia nicht (wird von main.ts und Bausteinen gelesen).
if (!window.matchMedia) {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
}

beforeEach(async () => {
  const start = await api.start();
  z.e = start.einstellungen;
  z.geraete = start.geraete;
  z.status = null;
  seitenHoererLeeren();
  spracheSetzen("de");
  localStorage.clear();
  document.body.replaceChildren();
});

afterEach(() => {
  vi.useRealTimers();
});

/** Status wie vom Motor, mit sinnvollen Grundwerten. */
export function status(teil: Partial<Status> = {}): Status {
  return {
    laeuft: true,
    fehler: null,
    profil: "Aus",
    profil_von_hand: false,
    programm: "",
    admin_problem: false,
    figur: null,
    ausgaenge: [],
    pegel_db: null,
    sounds_laufen: [],
    sounds_stand: [],
    sounds_fehler: [],
    sounds_laden: 0,
    stumm: false,
    spricht: false,
    umgebung: null,
    umgebung_hotkey: false,
    aufnahme_s: null,
    abhoeren: false,
    ...teil,
  };
}

/** Seite in das Dokument hängen und zurückgeben. */
export function zeigen(seite: HTMLElement): HTMLElement {
  document.body.append(seite);
  return seite;
}
