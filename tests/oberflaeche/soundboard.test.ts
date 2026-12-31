// Ablauf „Soundboard-Taste drücken“ auf der Seite Sounds.
import { describe, expect, it, vi } from "vitest";
import { api } from "../../src/api";
import { spracheSetzen, t } from "../../src/i18n";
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

  const rpKnopf = (seite: HTMLElement) => [...seite.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent?.includes(t("snd.rpHolen")));

  it("RP-Sounds dazuholen: ein Klick, dann ist der Knopf weg", async () => {
    const holen = vi.spyOn(api, "rpSoundsHolen");
    const eigene = z.e.sounds.map((s) => s.name);
    const seite = zeigen(soundsSeite());
    await vi.waitFor(() => expect(rpKnopf(seite)?.hidden).toBe(false));
    rpKnopf(seite)!.click();
    await vi.waitFor(() => expect(rpKnopf(seite)?.hidden).toBe(true));
    expect(holen).toHaveBeenCalledOnce();
    // Eigene Sounds sind noch da, die neuen sieht man sofort in ihrem Reiter.
    expect(z.e.sounds.map((s) => s.name)).toEqual(expect.arrayContaining(eigene));
    expect([...seite.querySelectorAll(".pad .pad-name")].map((el) => el.textContent)).toContain("Polizeisirene");
  });

  it("RP-Sounds: kein Knopf, wenn alle da sind, und Text auf Englisch", async () => {
    vi.spyOn(api, "rpSoundsFehlen").mockResolvedValue(0);
    const seite = zeigen(soundsSeite());
    await new Promise((r) => setTimeout(r));
    expect(rpKnopf(seite)?.hidden).toBe(true);
    spracheSetzen("en");
    expect(t("snd.rpHolen")).toBe("Get RP sounds");
  });
});
