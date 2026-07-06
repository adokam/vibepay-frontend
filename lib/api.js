const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

class ApiClientError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Set by AuthProvider on mount — lets this plain module refresh tokens
// without importing the React context (avoids a circular dependency).
let refreshHandler = null;
export function setRefreshHandler(fn) {
  refreshHandler = fn;
}

async function rawRequest(path, { method = "GET", token, body, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let json;
  try {
    json = await res.json();
  } catch {
    throw new ApiClientError(res.status, "Unexpected response from server");
  }

  if (!res.ok || json.success === false) {
    throw new ApiClientError(res.status, json.message || "Request failed", json.details);
  }

  return { data: json.data, meta: json.meta };
}

/**
 * Same as rawRequest, but on a 401 (expired access token) tries exactly one
 * silent refresh-and-retry before giving up. This is what lets a user's
 * session survive past the 15-minute access token lifetime without having
 * to log in again every time.
 */
async function request(path, opts = {}) {
  try {
    return await rawRequest(path, opts);
  } catch (err) {
    if (err.status === 401 && refreshHandler && !opts._isRetry) {
      const newToken = await refreshHandler();
      if (newToken) {
        return rawRequest(path, { ...opts, token: newToken, _isRetry: true });
      }
    }
    throw err;
  }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  patch: (path, body, opts) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" }),
};

export { ApiClientError };
