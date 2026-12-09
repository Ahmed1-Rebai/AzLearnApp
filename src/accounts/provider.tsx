import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { call, centerClient, type ApiClient, type Schemas } from "@/api/client";
import { keys, storage } from "@/data/storage";
import { useI18n } from "@/i18n/provider";
import {
  accountId,
  accountsReducer,
  activeAccount,
  parseAccounts,
  serializeAccounts,
  type Account,
  type AccountsState,
  type CenterProfile,
} from "./model";
import { deleteToken, readToken, saveToken } from "./secure";

type Accounts = {
  state: AccountsState;
  active: Account | null;
  // False until the tokens are read from the secure store at start-up.
  ready: boolean;
  signedIn: (center: CenterProfile, issued: Schemas["DeviceSessionIssued"]) => Promise<Account>;
  activate: (id: string) => void;
  signOut: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  refreshCenter: (center: CenterProfile) => void;
  clientFor: (account: Account) => ApiClient;
};

const AccountsContext = createContext<Accounts | null>(null);

export const accountQueryKey = (id: string) => ["account", id] as const;

export function AccountsProvider({ children }: { children: ReactNode }) {
  const { locale } = useI18n();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(accountsReducer, undefined, () =>
    parseAccounts(storage.getString(keys.accounts)),
  );
  const [ready, setReady] = useState(false);
  const tokens = useRef(new Map<string, string>());
  const clients = useRef(new Map<string, ApiClient>());
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    storage.set(keys.accounts, serializeAccounts(state));
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      state.accounts.map(async (a) => {
        const token = await readToken(a.id).catch(() => null);
        if (token) tokens.current.set(a.id, token);
      }),
    ).finally(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // Read once at start-up; later changes go through signedIn, signOut and remove.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const forget = useCallback(
    async (id: string) => {
      tokens.current.delete(id);
      clients.current.delete(id);
      queryClient.removeQueries({ queryKey: accountQueryKey(id) });
      await deleteToken(id).catch(() => undefined);
    },
    [queryClient],
  );

  const clientFor = useCallback(
    (account: Account) => {
      let client = clients.current.get(account.id);
      if (!client) {
        client = centerClient(account.center.host, () => localeRef.current, {
          token: () => tokens.current.get(account.id) ?? null,
          onUnauthorized: () => {
            dispatch({ type: "needsSignIn", id: account.id });
            void forget(account.id);
          },
        });
        clients.current.set(account.id, client);
      }
      return client;
    },
    [forget],
  );

  const signedIn = useCallback(
    async (center: CenterProfile, issued: Schemas["DeviceSessionIssued"]) => {
      const client = centerClient(center.host, () => localeRef.current, {
        token: () => issued.token,
        onUnauthorized: () => undefined,
      });
      const me = await call(client.GET("/api/v1/auth/me"));
      const account: Account = {
        id: accountId(center.id, me.id),
        center,
        userId: me.id,
        email: me.email,
        displayName: me.fullName ?? null,
        sessionId: issued.sessionId,
        signedInAt: new Date().toISOString(),
        needsSignIn: false,
      };
      await saveToken(account.id, issued.token);
      tokens.current.set(account.id, issued.token);
      clients.current.delete(account.id);
      queryClient.removeQueries({ queryKey: accountQueryKey(account.id) });
      dispatch({ type: "signedIn", account });
      return account;
    },
    [queryClient],
  );

  // The session ends on the center too when it can be reached; the phone forgets the token either way.
  const endSession = useCallback(
    async (id: string) => {
      const account = state.accounts.find((a) => a.id === id);
      if (account && tokens.current.has(id)) {
        await call(clientFor(account).POST("/api/v1/auth/device/logout")).catch(() => undefined);
      }
      await forget(id);
    },
    [state.accounts, clientFor, forget],
  );

  const signOut = useCallback(
    async (id: string) => {
      await endSession(id);
      dispatch({ type: "needsSignIn", id });
    },
    [endSession],
  );

  const remove = useCallback(
    async (id: string) => {
      await endSession(id);
      dispatch({ type: "remove", id });
    },
    [endSession],
  );

  const value = useMemo<Accounts>(
    () => ({
      state,
      active: activeAccount(state),
      ready,
      signedIn,
      activate: (id) => dispatch({ type: "activate", id }),
      signOut,
      remove,
      refreshCenter: (center) => dispatch({ type: "center", center }),
      clientFor,
    }),
    [state, ready, signedIn, signOut, remove, clientFor],
  );

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts(): Accounts {
  const context = useContext(AccountsContext);
  if (!context) throw new Error("useAccounts needs an AccountsProvider.");
  return context;
}
