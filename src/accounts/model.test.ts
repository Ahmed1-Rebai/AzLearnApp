import { describe, expect, it } from "vitest";
import {
  accountId,
  accountsReducer,
  activeAccount,
  emptyAccounts,
  parseAccounts,
  serializeAccounts,
  tokenKey,
  type Account,
  type CenterProfile,
} from "./model";

const falcon: CenterProfile = {
  id: "c1",
  slug: "falcon",
  host: "falcon.learn.example",
  name: { en: "Falcon Academy", ar: "أكاديمية الصقر" },
  defaultLocale: "ar",
  logoUrl: null,
  brandColor: "#0F5560",
};
const nile: CenterProfile = {
  ...falcon,
  id: "c2",
  slug: "nile",
  host: "nile.example.com",
  name: { en: "Nile Institute" },
};

function account(center: CenterProfile, userId: string): Account {
  return {
    id: accountId(center.id, userId),
    center,
    userId,
    email: `${userId}@example.com`,
    displayName: null,
    sessionId: `s-${userId}`,
    signedInAt: "2026-12-09T10:00:00Z",
    needsSignIn: false,
  };
}

describe("accounts on the phone", () => {
  it("adds a sign-in as the active account and replaces the same person at the same center", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(nile, "u9") });
    expect(state.accounts.map((a) => a.id)).toEqual(["c2:u9", "c1:u1"]);
    expect(activeAccount(state)?.center.slug).toBe("nile");

    state = accountsReducer(state, {
      type: "signedIn",
      account: { ...account(falcon, "u1"), sessionId: "new" },
    });
    expect(state.accounts).toHaveLength(2);
    expect(activeAccount(state)?.sessionId).toBe("new");
  });

  it("keeps two people of one center apart, and never merges accounts of two centers", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(falcon, "u2") });
    state = accountsReducer(state, { type: "signedIn", account: account(nile, "u1") });
    expect(state.accounts.map((a) => a.id).sort()).toEqual(["c1:u1", "c1:u2", "c2:u1"]);
  });

  it("switches, and removing the active account moves to the most recent other one", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(nile, "u9") });
    state = accountsReducer(state, { type: "activate", id: "c1:u1" });
    expect(state.activeId).toBe("c1:u1");
    expect(accountsReducer(state, { type: "activate", id: "missing" })).toBe(state);

    state = accountsReducer(state, { type: "remove", id: "c1:u1" });
    expect(state.activeId).toBe("c2:u9");
    state = accountsReducer(state, { type: "remove", id: "c2:u9" });
    expect(state).toEqual(emptyAccounts);
  });

  it("asks only the account the center refused to sign in again", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(nile, "u9") });
    state = accountsReducer(state, { type: "needsSignIn", id: "c1:u1" });
    expect(state.accounts.find((a) => a.id === "c1:u1")?.needsSignIn).toBe(true);
    expect(state.accounts.find((a) => a.id === "c2:u9")?.needsSignIn).toBe(false);
    state = accountsReducer(state, { type: "signedIn", account: account(falcon, "u1") });
    expect(activeAccount(state)?.needsSignIn).toBe(false);
  });

  it("refreshes a center's name and colours on every account of that center", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(falcon, "u2") });
    state = accountsReducer(state, {
      type: "center",
      center: { ...falcon, brandColor: "#123456" },
    });
    expect(state.accounts.every((a) => a.center.brandColor === "#123456")).toBe(true);
    state = accountsReducer(state, {
      type: "profile",
      id: "c1:u2",
      email: "new@example.com",
      displayName: "Sara",
    });
    expect(state.accounts.find((a) => a.id === "c1:u2")?.displayName).toBe("Sara");
  });

  it("survives a restart and ignores what it cannot read", () => {
    let state = accountsReducer(emptyAccounts, {
      type: "signedIn",
      account: account(falcon, "u1"),
    });
    state = accountsReducer(state, { type: "signedIn", account: account(nile, "u9") });
    expect(parseAccounts(serializeAccounts(state))).toEqual(state);
    expect(parseAccounts(undefined)).toEqual(emptyAccounts);
    expect(parseAccounts("{oops")).toEqual(emptyAccounts);
    expect(parseAccounts(JSON.stringify({ version: 99, accounts: [], activeId: null }))).toEqual(
      emptyAccounts,
    );
    const damaged = JSON.parse(serializeAccounts(state)) as {
      accounts: unknown[];
      activeId: string;
    };
    damaged.accounts.push({ id: 42 });
    damaged.activeId = "gone";
    expect(parseAccounts(JSON.stringify(damaged)).accounts).toHaveLength(2);
    expect(parseAccounts(JSON.stringify(damaged)).activeId).toBe("c2:u9");
  });

  it("names tokens with characters the secure store accepts", () => {
    expect(tokenKey("0197a1b2-c3d4:0197a1b2-ffff")).toBe("token_0197a1b2-c3d4_0197a1b2-ffff");
  });
});
