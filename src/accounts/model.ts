// The accounts kept on this phone, one per person per center (decision M-03, option A). Centers stay independent:
// nothing here links two accounts, and each has its own token in the secure store.

export type CenterProfile = {
  id: string;
  slug: string;
  host: string;
  name: Record<string, string>;
  defaultLocale: string;
  logoUrl: string | null;
  brandColor: string | null;
};

export type Account = {
  id: string;
  center: CenterProfile;
  userId: string;
  email: string;
  displayName: string | null;
  sessionId: string;
  signedInAt: string;
  // Set when the center answered 401: the token is gone and only this account asks to sign in again.
  needsSignIn: boolean;
};

export type AccountsState = { accounts: Account[]; activeId: string | null };

export const emptyAccounts: AccountsState = { accounts: [], activeId: null };

export type AccountsAction =
  | { type: "signedIn"; account: Account }
  | { type: "activate"; id: string }
  | { type: "remove"; id: string }
  | { type: "needsSignIn"; id: string }
  | { type: "profile"; id: string; email: string; displayName: string | null }
  | { type: "center"; center: CenterProfile };

export function accountId(centerId: string, userId: string): string {
  return `${centerId}:${userId}`;
}

// Secure store keys allow letters, digits, ".", "-" and "_".
export function tokenKey(id: string): string {
  return `token_${id.replace(/[^A-Za-z0-9._-]/g, "_")}`;
}

export function accountsReducer(state: AccountsState, action: AccountsAction): AccountsState {
  switch (action.type) {
    case "signedIn": {
      const others = state.accounts.filter((a) => a.id !== action.account.id);
      return { accounts: [action.account, ...others], activeId: action.account.id };
    }
    case "activate":
      return state.accounts.some((a) => a.id === action.id)
        ? { ...state, activeId: action.id }
        : state;
    case "remove": {
      const accounts = state.accounts.filter((a) => a.id !== action.id);
      const activeId = state.activeId === action.id ? (accounts[0]?.id ?? null) : state.activeId;
      return { accounts, activeId };
    }
    case "needsSignIn":
      return {
        ...state,
        accounts: state.accounts.map((a) => (a.id === action.id ? { ...a, needsSignIn: true } : a)),
      };
    case "profile":
      return {
        ...state,
        accounts: state.accounts.map((a) =>
          a.id === action.id ? { ...a, email: action.email, displayName: action.displayName } : a,
        ),
      };
    case "center":
      return {
        ...state,
        accounts: state.accounts.map((a) =>
          a.center.id === action.center.id ? { ...a, center: action.center } : a,
        ),
      };
  }
}

export function activeAccount(state: AccountsState): Account | null {
  return state.accounts.find((a) => a.id === state.activeId) ?? null;
}

const STORE_VERSION = 1;

export function serializeAccounts(state: AccountsState): string {
  return JSON.stringify({ version: STORE_VERSION, ...state });
}

// Anything unreadable or from another version starts empty: the tokens stay in the secure store until replaced.
export function parseAccounts(raw: string | undefined | null): AccountsState {
  if (!raw) return emptyAccounts;
  try {
    const data = JSON.parse(raw) as Partial<AccountsState> & { version?: number };
    if (data.version !== STORE_VERSION || !Array.isArray(data.accounts)) return emptyAccounts;
    const accounts = data.accounts.filter(isAccount);
    const activeId = accounts.some((a) => a.id === data.activeId)
      ? (data.activeId as string)
      : (accounts[0]?.id ?? null);
    return { accounts, activeId };
  } catch {
    return emptyAccounts;
  }
}

function isAccount(value: unknown): value is Account {
  if (typeof value !== "object" || value === null) return false;
  const a = value as Record<string, unknown>;
  const c = a.center as Record<string, unknown> | undefined;
  return (
    typeof a.id === "string" &&
    typeof a.userId === "string" &&
    typeof a.email === "string" &&
    typeof a.sessionId === "string" &&
    typeof a.needsSignIn === "boolean" &&
    typeof c === "object" &&
    c !== null &&
    typeof c.id === "string" &&
    typeof c.host === "string" &&
    typeof c.slug === "string" &&
    typeof c.name === "object"
  );
}
