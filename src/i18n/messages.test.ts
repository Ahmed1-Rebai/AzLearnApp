import { describe, expect, it } from "vitest";
import { formatMessage, pluralCategory } from "./format";
import { catalogues, keysOf, lookup, translate } from "./messages";

describe("catalogues", () => {
  it("have the same keys in Arabic and English", () => {
    expect(keysOf(catalogues.ar).sort()).toEqual(keysOf(catalogues.en).sort());
  });

  it("parse in both languages", () => {
    for (const locale of ["ar", "en"] as const) {
      for (const key of keysOf(catalogues[locale])) {
        expect(
          () => formatMessage(lookup(catalogues[locale], key)!, { count: 3 }, locale),
          key,
        ).not.toThrow();
      }
    }
  });
});

describe("formatMessage", () => {
  it("fills arguments and leaves unknown ones visible", () => {
    expect(formatMessage("Access your account at {center}.", { center: "Falcon" })).toBe(
      "Access your account at Falcon.",
    );
    expect(formatMessage("Hello {name}")).toBe("Hello {name}");
  });

  it("uses Arabic's six plural forms with Western digits", () => {
    const message =
      "{count, plural, zero {لا دروس} one {درس واحد} two {درسان} few {# دروس} many {# درسًا} other {# درس}}";
    expect([0, 1, 2, 3, 11, 100].map((count) => formatMessage(message, { count }, "ar"))).toEqual([
      "لا دروس",
      "درس واحد",
      "درسان",
      "3 دروس",
      "11 درسًا",
      "100 درس",
    ]);
  });

  it("prefers an exact match and nests arguments in branches", () => {
    const message = "{count, plural, =0 {Nothing at {center}} one {# course} other {# courses}}";
    expect(formatMessage(message, { count: 0, center: "Falcon" }, "en")).toBe("Nothing at Falcon");
    expect(formatMessage(message, { count: 1 }, "en")).toBe("1 course");
    expect(formatMessage(message, { count: 7 }, "en")).toBe("7 courses");
  });

  it("selects", () => {
    expect(formatMessage("{kind, select, app {The app} other {A browser}}", { kind: "app" })).toBe(
      "The app",
    );
    expect(formatMessage("{kind, select, app {The app} other {A browser}}", { kind: "web" })).toBe(
      "A browser",
    );
  });

  it("follows CLDR plural rules", () => {
    expect([0, 1, 2, 5, 10, 11, 99, 102, 1.5].map((n) => pluralCategory("ar", n))).toEqual([
      "zero",
      "one",
      "two",
      "few",
      "few",
      "many",
      "many",
      "other",
      "other",
    ]);
    expect([0, 1, 2].map((n) => pluralCategory("en", n))).toEqual(["other", "one", "other"]);
  });
});

describe("translate", () => {
  it("reads the web's namespaces and the app's own", () => {
    expect(translate("en", "auth.signInSubmit")).toBe("Sign in");
    expect(translate("ar", "app.tabs.courses")).toBe("الدورات");
    expect(translate("en", "app.courses.lessons", { count: 1 })).toBe("1 lesson");
  });
});
