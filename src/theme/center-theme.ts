import { contrast, mix, parseHex, untilContrast } from "./color";
import { palette, type ColorScheme, type Colors } from "./tokens";

// A center's look in the app: AZ-Learn's neutral grounds and state colours, with the action colour taken from the
// center's brand colour and moved only as far as it must be to read (4.5:1 for text, as the web checks).
export function themeColors(scheme: ColorScheme, brandColor: string | null | undefined): Colors {
  const base: Colors = { ...palette[scheme] };
  const brand = brandColor && parseHex(brandColor) ? brandColor.toUpperCase() : null;
  if (!brand) return base;

  if (scheme === "light") {
    const primary = untilContrast(brand, base.onPrimary, 4.5, "#000000");
    return {
      ...base,
      primary,
      primaryHover: mix(primary, "#000000", 0.15),
      primarySoft: mix(primary, base.bg, 0.9),
      primaryText: untilContrast(primary, base.bg, 4.5, "#000000"),
      brandSurface: primary,
      focus: primary,
    };
  }

  const primary = untilContrast(brand, base.bg, 4.5, "#FFFFFF");
  const onPrimary = contrast(base.onPrimary, primary) >= 4.5 ? base.onPrimary : "#FFFFFF";
  return {
    ...base,
    primary,
    onPrimary,
    primaryHover: mix(primary, "#FFFFFF", 0.2),
    primarySoft: mix(primary, base.bg, 0.8),
    primaryText: untilContrast(primary, base.bg, 4.5, "#FFFFFF"),
    brandSurface: untilContrast(mix(brand, base.bg, 0.35), base.onBrand, 4.5, "#000000"),
    focus: primary,
  };
}
