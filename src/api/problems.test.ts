import { describe, expect, it } from "vitest";
import { catalogues, lookup } from "../i18n/messages";
import { API_PROBLEM_CODES } from "./problem-codes";
import { ApiError, NetworkError, problemCode, problemMessageKey } from "./problems";

describe("problem messages", () => {
  it("has a message in both languages for every code the platform sends", () => {
    for (const code of API_PROBLEM_CODES) {
      const key = problemMessageKey({ code });
      expect(lookup(catalogues.en, key), code).toBeTypeOf("string");
      expect(lookup(catalogues.ar, key), code).toBeTypeOf("string");
    }
  });

  it("reads the code, then the status, and says when the network failed", () => {
    expect(problemCode(new ApiError(401, { code: "auth.invalid_credentials" }))).toBe(
      "auth.invalid_credentials",
    );
    expect(problemCode(new ApiError(401, {}))).toBe("auth.unauthenticated");
    expect(problemCode(new ApiError(429, { code: "something.new" }))).toBe("auth.rate_limited");
    expect(problemCode(new ApiError(500, {}))).toBe("common.unexpected_error");
    expect(problemCode(new NetworkError())).toBe("common.network_error");
    expect(problemCode("nonsense")).toBe("common.unexpected_error");
  });

  it("names the password rule that failed", () => {
    expect(
      problemMessageKey(
        new ApiError(400, { code: "auth.password_rejected", reasons: ["PasswordTooShort"] }),
      ),
    ).toBe("problems.auth_password_too_short");
    expect(problemMessageKey(new ApiError(400, { code: "auth.password_rejected" }))).toBe(
      "problems.auth_password_rejected",
    );
  });
});
