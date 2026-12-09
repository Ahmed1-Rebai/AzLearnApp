import { describe, expect, it } from "vitest";
import { contrast, mix, parseHex } from "./color";
import { themeColors } from "./center-theme";
import { palette } from "./tokens";

const brands = [
  "#0F5560",
  "#FFD400",
  "#9FD8FF",
  "#E11D48",
  "#111111",
  "#FFFFFF",
  "#22C55E",
  "#7C3AED",
];

describe("theming from a center's colour", () => {
  it("keeps AZ-Learn's own colours when the center has none or an unreadable value", () => {
    expect(themeColors("light", null)).toEqual(palette.light);
    expect(themeColors("dark", "not-a-colour")).toEqual(palette.dark);
  });

  it("uses a readable brand colour as it is", () => {
    expect(themeColors("light", "#0f5560").primary).toBe("#0F5560");
  });

  for (const brand of brands) {
    it(`keeps text readable on and around ${brand} in both modes`, () => {
      const light = themeColors("light", brand);
      expect(contrast(light.onPrimary, light.primary)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(light.primaryText, light.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(light.onBrand, light.brandSurface)).toBeGreaterThanOrEqual(4.5);

      const dark = themeColors("dark", brand);
      expect(contrast(dark.onPrimary, dark.primary)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(dark.primaryText, dark.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(dark.onBrand, dark.brandSurface)).toBeGreaterThanOrEqual(4.5);
      expect(dark.bg).toBe(palette.dark.bg);
    });
  }

  it("matches the design system's verified contrast for its own palette", () => {
    expect(contrast(palette.light.text, palette.light.bg)).toBeCloseTo(16.64, 1);
    expect(contrast(palette.dark.onPrimary, palette.dark.primary)).toBeCloseTo(7.49, 1);
  });

  it("mixes and parses colours", () => {
    expect(parseHex("#0f5560")).toEqual([15, 85, 96]);
    expect(parseHex("0F5560")).toEqual([15, 85, 96]);
    expect(parseHex("#fff")).toBeNull();
    expect(mix("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});
