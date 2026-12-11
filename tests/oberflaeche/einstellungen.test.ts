// Ablauf „Einstellungen speichern“: Änderung geht an den Motor (der speichert).
import { describe, expect, it, vi } from "vitest";
import { api } from "../../src/api";
import { t } from "../../src/i18n";
import { einstellungenSeite } from "../../src/seiten/einstellungen";
import { aendern, z } from "../../src/zustand";
import type { Einstellungen } from "../../src/typen";
import { zeigen } from "./vorbereiten";

function schalter(seite: HTMLElement, text: string): HTMLInputElement {
  const label = [...seite.querySelectorAll("label.schalter")].find((el) => el.querySelector(".schalter-text .text-l")?.textContent === text);
  const input = label?.querySelector<HTMLInputElement>("input[type=checkbox]");
  if (!input) throw new Error(`Kein Schalter „${text}“`);
  return input;
}

describe("Einstellungen speichern", () => {
  it("Schalter „Overlay anzeigen“ schickt den neuen Wert an den Motor", async () => {
    vi.useFakeTimers();
    const setzen = vi.spyOn(api, "einstellungenSetzen");
    const vorher = z.e.oberflaeche.overlay;
    const seite = zeigen(einstellungenSeite());

    schalter(seite, t("ein.overlayAn")).click();
    await vi.runAllTimersAsync();

    expect(z.e.oberflaeche.overlay).toBe(!vorher);
    expect(setzen).toHaveBeenCalled();
    const gesendet = setzen.mock.calls.at(-1)![0] as Einstellungen;
    expect(gesendet.oberflaeche.overlay).toBe(!vorher);
  });

  it("gespeicherter Wert kommt beim nächsten Start wieder", async () => {
    vi.useFakeTimers();
    const seite = zeigen(einstellungenSeite());
    const vorher = z.e.oberflaeche.overlay;
    schalter(seite, t("ein.overlayAn")).click();
    await vi.runAllTimersAsync();

    const neu = await api.start();
    expect(neu.einstellungen.oberflaeche.overlay).toBe(!vorher);
  });

  it("viele schnelle Änderungen: weniger Aufrufe, der letzte hat den Endstand", async () => {
    vi.useFakeTimers();
    const setzen = vi.spyOn(api, "einstellungenSetzen");
    for (let i = 1; i <= 10; i++) aendern((e) => (e.mischer.ducking_db = -i));
    await vi.runAllTimersAsync();

    expect(setzen.mock.calls.length).toBeGreaterThan(0);
    expect(setzen.mock.calls.length).toBeLessThan(10);
    const letzte = setzen.mock.calls.at(-1)![0] as Einstellungen;
    expect(letzte.mischer.ducking_db).toBe(-10);
  });
});
