import { describe, expect, it } from "vitest";
import {
  directionalScale,
  intlLocale,
  isRtl,
  needsRestart,
  pickText,
  resolveLocale,
} from "./locale";

describe("locale and direction", () => {
  it("follows the phone until a language is chosen", () => {
    expect(resolveLocale("system", ["ar-SA", "en-US"])).toBe("ar");
    expect(resolveLocale("system", ["fr-FR", "en-GB"])).toBe("en");
    expect(resolveLocale("system", ["fr-FR"])).toBe("en");
    expect(resolveLocale("ar", ["en-US"])).toBe("ar");
  });

  it("restarts only when the reading direction changes", () => {
    expect(isRtl("ar")).toBe(true);
    expect(needsRestart("ar", false)).toBe(true);
    expect(needsRestart("ar", true)).toBe(false);
    expect(needsRestart("en", true)).toBe(true);
  });

  it("mirrors directional icons in Arabic only", () => {
    expect(directionalScale("ar")).toBe(-1);
    expect(directionalScale("en")).toBe(1);
  });

  it("sets the Gregorian calendar and Western digits for Arabic dates", () => {
    expect(intlLocale("ar")).toBe("ar-u-ca-gregory-nu-latn");
    const date = new Date(Date.UTC(2026, 2, 15));
    expect(
      new Intl.DateTimeFormat(intlLocale("ar"), { month: "numeric", timeZone: "UTC" }).format(date),
    ).toBe("3");
  });

  it("shows a center's name in the reader's language first", () => {
    const name = { ar: "أكاديمية الصقر", en: "Falcon Academy" };
    expect(pickText(name, "en")).toBe("Falcon Academy");
    expect(pickText({ ar: "أكاديمية الصقر" }, "en", "ar")).toBe("أكاديمية الصقر");
    expect(pickText(null, "en")).toBe("");
  });
});
