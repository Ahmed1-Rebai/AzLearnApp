import { describe, expect, it } from "vitest";
import { centerWebUrl, parseCenterKey } from "./link";

describe("center links and codes", () => {
  it("reads a website address however it was typed or scanned", () => {
    expect(parseCenterKey("https://falcon.learn.example/ar/programs?x=1")).toEqual({
      kind: "host",
      value: "falcon.learn.example",
    });
    expect(parseCenterKey("  Academy.Example.com ")).toEqual({
      kind: "host",
      value: "academy.example.com",
    });
    expect(parseCenterKey("http://academy.example.com:8443/")).toEqual({
      kind: "host",
      value: "academy.example.com",
    });
    expect(parseCenterKey("academy.example.com.")).toEqual({
      kind: "host",
      value: "academy.example.com",
    });
  });

  it("reads a short code as the center's platform name", () => {
    expect(parseCenterKey("falcon-academy")).toEqual({ kind: "slug", value: "falcon-academy" });
  });

  it("refuses what is not a center's address", () => {
    for (const input of [
      "",
      "a",
      "-bad-",
      "mailto:x@example.com",
      "tel:123",
      "azlearn://x",
      "192.168.1.1",
      "under_score.example",
      "x".repeat(400),
    ]) {
      expect(parseCenterKey(input), input).toBeNull();
    }
  });

  it("builds web addresses on the center's own host and language", () => {
    expect(centerWebUrl("falcon.learn.example", "ar", "/auth/forgot-password")).toBe(
      "https://falcon.learn.example/ar/auth/forgot-password",
    );
  });
});
