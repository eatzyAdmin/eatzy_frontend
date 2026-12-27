import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

let accessToken: string | null = null;
const accessTokenListeners = new Set<() => void>();
let tokenGeneration = 0;
let refreshInFlight: Promise<string> | null = null;
type SessionRequest = InternalAxiosRequestConfig & { _retry?: boolean; _authGeneration?: number };
class SessionChangedError extends Error {}

export const setAccessToken = (token: string | null) => {
  tokenGeneration++;
  updateAccessToken(token);
};
export const getAccessToken = () => accessToken;

export function subscribeAccessToken(listener: () => void) {
  accessTokenListeners.add(listener);
  return () => { accessTokenListeners.delete(listener); };
}

function updateAccessToken(token: string | null) {
  if (accessToken === token) return;
  accessToken = token;
  accessTokenListeners.forEach((listener) => listener());
}

/** Pages for people without a session: finding none there is normal, not an expired sign-in. */
const SIGNED_OUT_PAGES = ["/login", "/register", "/forgot-password", "/onboarding"];

const usesOwnCredentials = (url = "") => {
  const path = url.split("?")[0];
  return [
    "/api/v1/auth/login", "/api/v1/auth/register", "/api/v1/auth/register/driver", "/api/v1/auth/refresh",
    "/api/v1/auth/password/forgot", "/api/v1/auth/password/check", "/api/v1/auth/password/reset",
  ].includes(path)
    || path.startsWith("/api/v1/email/");
};

export const http = axios.create({
  baseURL: "/api/proxy",
  withCredentials: true,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

http.interceptors.request.use((config: SessionRequest) => {
  if (config._authGeneration !== undefined && config._authGeneration !== tokenGeneration) {
    throw new SessionChangedError("Session changed before request retry");
  }
  config._authGeneration = tokenGeneration;
  // Explicit build-time namespace: cookies are shared across localhost ports.
  const app = process.env.NEXT_PUBLIC_EATZY_APP;
  if (app) config.headers.set("X-Eatzy-App", app);
  if (usesOwnCredentials(config.url)) config.headers.delete("Authorization");
  else if (accessToken) config.headers.set("Authorization", `Bearer ${accessToken}`);
  return config;
});

function refreshAccessToken(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;
  const generation = tokenGeneration;
  const pending = (async () => {
    try {
      const body: unknown = await http.get("/api/v1/auth/refresh", { timeout: 5000 });
      const record = body as { access_token?: unknown; data?: { access_token?: unknown } } | null;
      const token = record?.data?.access_token ?? record?.access_token;
      if (generation !== tokenGeneration) throw new SessionChangedError("Session changed during refresh");
      if (typeof token !== "string" || !token.trim()) throw new Error("Refresh response has no access token");
      // Automatic rotation preserves the account generation; explicit login/logout changes it.
      updateAccessToken(token);
      return token;
    } catch (error) {
      if (generation !== tokenGeneration && !(error instanceof SessionChangedError)) {
        throw new SessionChangedError("Session changed during refresh");
      }
      if (!(error instanceof SessionChangedError)) {
        setAccessToken(null);
        if (typeof window !== "undefined" && !SIGNED_OUT_PAGES.some((page) => window.location.pathname.startsWith(page))) {
          window.localStorage.setItem("auth_expired", "true");
          window.location.href = "/login";
        }
      }
      throw error;
    }
  })();
  refreshInFlight = pending;
  void pending.then(
    () => { if (refreshInFlight === pending) refreshInFlight = null; },
    () => { if (refreshInFlight === pending) refreshInFlight = null; },
  );
  return pending;
}

http.interceptors.response.use(
  (response) => {
    const request = response.config as SessionRequest;
    if (request._authGeneration !== undefined && request._authGeneration !== tokenGeneration) {
      throw new SessionChangedError("Session changed while response was in flight");
    }
    return response.data ?? response;
  },
  async (error: AxiosError) => {
    const request = error.config as SessionRequest | undefined;
    if (request && error.response?.status === 401 && !request._retry && !usesOwnCredentials(request.url)) {
      request._retry = true;
      if (request._authGeneration !== tokenGeneration) {
        throw new SessionChangedError("Session changed while request was in flight");
      }
      const sentToken = request.headers.get("Authorization");
      // An older request may fail after another request already refreshed the session.
      const token = accessToken && sentToken !== `Bearer ${accessToken}`
        ? accessToken : await refreshAccessToken();
      request.headers.set("Authorization", `Bearer ${token}`);
      return http(request);
    }
    return Promise.reject(error.response?.data ?? error);
  },
);
