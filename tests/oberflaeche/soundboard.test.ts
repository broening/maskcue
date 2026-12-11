// Ablauf „Soundboard-Taste drücken“ auf der Seite Sounds.
import { describe, expect, it, vi } from "vitest";
import { api } from "../../src/api";
import { t } from "../../src/i18n";
import { soundsSeite } from "../../src/seiten/sounds";
import { z } from "../../src/zustand";
import { zeigen } from "./vorbereiten";

function pad(seite: HTMLElement, name: string): HTMLElement {
  const p = [...seite.querySelectorAll<HTMLElement>(".pad")].find((el) => el.querySelector(".pad-name")?.textContent === name);
  if (!p) throw new Error(`Kein Pad „${name}“`);
  return p;
}

describe("Soundboard", () => {
  it("zeigt ein Pad je Sound", () => {
    const seite = zeigen(soundsSeite());
    const namen = [...seite.querySelectorAll(".pad .pad-name")].map((el) => el.textContent);
    expect(namen).toEqual(z.e.sounds.map((s) => s.name));
  });

  it("Klick auf ein Pad spielt genau diesen Sound", () => {
    const ausloesen = vi.spyOn(api, "ausloesen");
    const seite = zeigen(soundsSeite());
    pad(seite, "Wind").querySelector<HTMLButtonElement>(".pad-knopf")!.click();
    expect(ausloesen).toHaveBeenCalledExactlyOnceWith("Wind");
  });

  it("Stopp-Knopf am Pad stoppt diesen Sound", () => {
    const stopp = vi.spyOn(api, "soundStopp");
    const ausloesen = vi.spyOn(api, "ausloesen");
    const seite = zeigen(soundsSeite());
    pad(seite, "Kirchenglocken").querySelector<HTMLButtonElement>(`.pad-steuer [aria-label="${t("snd.stopp")}"]`)!.click();
    expect(stopp).toHaveBeenCalledExactlyOnceWith("Kirchenglocken");
    expect(ausloesen).not.toHaveBeenCalled();
  });
});
