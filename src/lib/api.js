"use client";

import { authClient } from "./auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

let cached = { token: null, at: 0 };
const TOKEN_TTL = 10 * 60 * 1000; // tokens live 15 min, refresh a little earlier

export const clearToken = () => {
  cached = { token: null, at: 0 };
};

async function getToken(force = false) {
  if (!force && cached.token && Date.now() - cached.at < TOKEN_TTL) return cached.token;
  const { data } = await authClient.token();
  cached = { token: data?.token || null, at: Date.now() };
  return cached.token;
}

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = "GET", body, auth = true, params } = {}, retry = true) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }

  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }

  // expired token -> fetch a fresh one once and retry
  if (res.status === 401 && auth && retry) {
    await getToken(true);
    return request(path, { method, body, auth, params }, false);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || "Request failed", res.status, data.details);
  return data;
}

export const api = {
  get: (path, params, opts) => request(path, { params, ...opts }),
  post: (path, body, opts) => request(path, { method: "POST", body, ...opts }),
  put: (path, body, opts) => request(path, { method: "PUT", body, ...opts }),
  patch: (path, body, opts) => request(path, { method: "PATCH", body, ...opts }),
  delete: (path, opts) => request(path, { method: "DELETE", ...opts }),
};
