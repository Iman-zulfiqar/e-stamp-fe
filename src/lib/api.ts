// api.ts
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export class ApiError<T = any> extends Error {
  status: number;
  url: string;
  data?: T;
  constructor(message: string, opts: { status: number; url: string; data?: T }) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.url = opts.url;
    this.data = opts.data;
  }
}

type ReqCtx = { url: string; config: RequestInit & { timeoutMs?: number } };
type RequestInterceptor = (ctx: ReqCtx) => Promise<ReqCtx> | ReqCtx;
type ResponseInterceptor = (res: Response, ctx: ReqCtx) => Promise<Response> | Response;
type ErrorInterceptor = (err: ApiError, ctx: ReqCtx) => Promise<void> | void;

export class ApiClient {
  private baseURL: string;

  // Interceptors
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  // Optional token refresher
  private tokenRefresher?: () => Promise<string | null>;
  private refreshing: Promise<string | null> | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;

    // Default request interceptor: JSON Content-Type & auth header
    this.useRequest(async ({ url, config }) => {
      const headers = new Headers(config.headers || {});
      const isFormData = config.body instanceof FormData;

      // Only set JSON Content-Type when not FormData and not already set
      if (!isFormData && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      // Attach token if available
      const token = localStorage.getItem('authToken');
      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      return { url, config: { ...config, headers } };
    });

    // Default response interceptor: pass-through
    this.useResponse((res) => res);
  }

  /* ---------- Public API ---------- */

  useRequest(fn: RequestInterceptor) {
    this.requestInterceptors.push(fn);
    return this;
  }
  useResponse(fn: ResponseInterceptor) {
    this.responseInterceptors.push(fn);
    return this;
  }
  useError(fn: ErrorInterceptor) {
    this.errorInterceptors.push(fn);
    return this;
  }
  setTokenRefresher(fn: () => Promise<string | null>) {
    this.tokenRefresher = fn;
    return this;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit & { timeoutMs?: number } = {},
    params?: Record<string, any>
  ): Promise<T> {
    const url = this.buildUrl(endpoint, params);

    // Merge defaults
    let ctx: ReqCtx = {
      url,
      config: {
        method: options.method ?? 'GET',
        ...options,
      },
    };

    // Run request interceptors (in order)
    for (const i of this.requestInterceptors) {
      ctx = await i(ctx);
    }

    // Timeout support
    const controller = new AbortController();
    const timeoutId =
      ctx.config.timeoutMs &&
      setTimeout(() => controller.abort(), ctx.config.timeoutMs);
    ctx.config.signal = ctx.config.signal ?? controller.signal;

    try {
      let res = await fetch(ctx.url, ctx.config);

      // Run response interceptors
      for (const i of this.responseInterceptors) {
        res = await i(res, ctx);
      }

      if (!res.ok) {
        // Try refresh once on 401 (if refresher set and not already retried)
        if (res.status === 401 && this.tokenRefresher && !this.refreshing) {
          this.refreshing = this.tokenRefresher();
          const newToken = await this.refreshing.finally(() => (this.refreshing = null));

          if (newToken) {
            // retry original request with new token
            const headers = new Headers(ctx.config.headers || {});
            headers.set('Authorization', `Bearer ${newToken}`);
            const retryRes = await fetch(ctx.url, { ...ctx.config, headers });
            if (retryRes.ok) {
              return (await this.parseBody<T>(retryRes)) as T;
            }
            // fall-through to error handling if retry still fails
            res = retryRes;
          }
        }

        // Build an ApiError with parsed body (if any)
        const errData = await this.safeParse(res);
        const apiErr = new ApiError(
          `HTTP ${res.status} ${res.statusText}`,
          { status: res.status, url: ctx.url, data: errData }
        );
        for (const i of this.errorInterceptors) await i(apiErr, ctx);
        throw apiErr;
      }

      return (await this.parseBody<T>(res)) as T;
    } finally {
      if (timeoutId) clearTimeout(timeoutId as any);
    }
  }

  get<T>(endpoint: string, params?: Record<string, any>, init: RequestInit = {}) {
    return this.request<T>(endpoint, { ...init, method: 'GET' }, params);
  }

  post<T>(endpoint: string, data?: any, init: RequestInit = {}, params?: Record<string, any>) {
    const body = data instanceof FormData ? data : data !== undefined ? JSON.stringify(data) : undefined;
    return this.request<T>(endpoint, { ...init, method: 'POST', body }, params);
  }

  put<T>(endpoint: string, data?: any, init: RequestInit = {}, params?: Record<string, any>) {
    const body = data instanceof FormData ? data : data !== undefined ? JSON.stringify(data) : undefined;
    return this.request<T>(endpoint, { ...init, method: 'PUT', body }, params);
  }

  delete<T>(endpoint: string, params?: Record<string, any>, init: RequestInit = {}) {
    return this.request<T>(endpoint, { ...init, method: 'DELETE' }, params);
  }

  /* ---------- Helpers ---------- */

  private buildUrl(endpoint: string, params?: Record<string, any>) {
    const url = `${this.baseURL}${endpoint}`;
    if (!params || Object.keys(params).length === 0) return url;
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null) continue;
      Array.isArray(v) ? v.forEach((x) => usp.append(k, String(x))) : usp.set(k, String(v));
    }
    return `${url}?${usp.toString()}`;
  }

  private async parseBody<T>(res: Response): Promise<T | null> {
    if (res.status === 204) return null as any;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return (await res.json()) as T;
    const text = await res.text();
    return text as unknown as T;
  }

  private async safeParse(res: Response) {
    try {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return await res.json();
      return await res.text();
    } catch {
      return undefined;
    }
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

/* ---------- Optional: register interceptors & token refresh ---------- */

// Example: log all requests
apiClient.useRequest(({ url, config }) => {
  if (import.meta.env.DEV) console.debug('[api] ->', config.method || 'GET', url, config);
  return { url, config };
});

// Example: log non-2xx responses
apiClient.useError((err) => {
  if (import.meta.env.DEV) console.warn('[api error]', err.status, err.url, err.data);
});

// Optional: token refresher (adjust to your API)
apiClient.setTokenRefresher(async () => {
  const refresh = localStorage.getItem('refreshToken');
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json(); // { token, refreshToken? }
    if (data?.token) {
      localStorage.setItem('authToken', data.token);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      return data.token;
    }
    return null;
  } catch {
    return null;
  }
});
