import createClient, { type Client, type Middleware } from "openapi-fetch";
import { PLATFORM_HOST } from "@/config";
import type { Locale } from "@/i18n/locale";
import { ApiError, NetworkError, type Problem } from "./problems";
import type { components, paths } from "./schema";

export type Schemas = components["schemas"];
export type ApiClient = Client<paths>;

const TIMEOUT_MS = 20_000;

// Every request names the reader's language (emails such as sign-in codes follow it) and gives up after a while.
function baseMiddleware(locale: () => Locale): Middleware {
  return {
    onRequest({ request }) {
      request.headers.set("Accept-Language", locale());
      return request;
    },
  };
}

function timedFetch(input: Request): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return fetch(input, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

export function platformClient(locale: () => Locale): ApiClient {
  const client = createClient<paths>({ baseUrl: `https://${PLATFORM_HOST}`, fetch: timedFetch });
  client.use(baseMiddleware(locale));
  return client;
}

export type CenterAuth = {
  token: () => string | null;
  // The center refused the token: this account, and only this one, must sign in again.
  onUnauthorized: () => void;
};

export function centerClient(host: string, locale: () => Locale, auth?: CenterAuth): ApiClient {
  const client = createClient<paths>({ baseUrl: `https://${host}`, fetch: timedFetch });
  client.use(baseMiddleware(locale));
  if (auth) {
    client.use({
      onRequest({ request }) {
        const token = auth.token();
        if (token) request.headers.set("Authorization", `Bearer ${token}`);
        return request;
      },
      onResponse({ request, response }) {
        if (response.status === 401 && request.headers.has("Authorization")) auth.onUnauthorized();
        return response;
      },
    });
  }
  return client;
}

// openapi-fetch returns errors as values; screens and queries want them thrown, typed.
export async function call<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let result: { data?: T; error?: unknown; response: Response };
  try {
    result = await request;
  } catch (error) {
    throw new NetworkError(error);
  }
  if (!result.response.ok) {
    throw new ApiError(
      result.response.status,
      (typeof result.error === "object" && result.error !== null ? result.error : {}) as Problem,
    );
  }
  return result.data as T;
}
