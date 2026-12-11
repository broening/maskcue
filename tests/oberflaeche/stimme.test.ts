// Ablauf „Stimme wählen“ auf der Übersicht.
import { describe, expect, it, vi } from "vitest";
import { api } from "../../src/api";
import { t } from "../../src/i18n";
import { uebersichtSeite } from "../../src/seiten/uebersicht";
import { statusVerteilen, z } from "../../src/zustand";
import { status, zeigen } from "./vorbereiten";

function kachel(seite: HTMLElement, name: string): HTMLButtonElement {
  const k = [...seite.querySelectorAll<HTMLButtonElement>(".stimme .kachel")].find((el) => el.querySelector(".kachel-name")?.textContent === name);
  if (!k) throw new Error(`Keine Kachel „${name}“`);
  return k;
}

describe("Stimme wählen", () => {
  it("zeigt „Normale Stimme“ und eine Kachel je Figur", () => {
    const seite = zeigen(uebersichtSeite());
    const namen = [...seite.querySelectorAll(".stimme .kachel-name")].map((el) => el.textContent);
    expect(namen).toEqual([t("ueb.normal"), ...z.e.figuren.map((f) => f.name)]);
  });

  it("Klick auf eine Figur wählt sie beim Motor", () => {
    const figur = vi.spyOn(api, "figur");
    const seite = zeigen(uebersichtSeite());
    kachel(seite, "Dämon").click();
    expect(figur).toHaveBeenCalledExactlyOnceWith("Dämon");
  });

  it("Klick auf „Normale Stimme“ schaltet die Figur aus", () => {
    const figur = vi.spyOn(api, "figur");
    const seite = zeigen(uebersichtSeite());
    kachel(seite, t("ueb.normal")).click();
    expect(figur).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("markiert genau die Figur als aktiv, die der Motor meldet", () => {
    const seite = zeigen(uebersichtSeite());
    statusVerteilen(status({ figur: "Dämon" }));
    const aktiv = [...seite.querySelectorAll(".stimme .kachel[aria-pressed='true']")].map((el) => el.querySelector(".kachel-name")?.textContent);
    expect(aktiv).toEqual(["Dämon"]);

    statusVerteilen(status({ figur: null }));
    expect(kachel(seite, "Dämon").getAttribute("aria-pressed")).toBe("false");
    expect(kachel(seite, t("ueb.normal")).getAttribute("aria-pressed")).toBe("true");
  });
});
