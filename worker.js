import { onRequestPost } from "./functions/api/contact.js";

const API_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=2592000",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

function apiResponse(body, status, extra = {}) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...API_HEADERS, ...extra },
  });
}

function secureApiResponse(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(API_HEADERS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (url.origin !== "https://situa.ai") {
        return apiResponse({ ok: false, error: "Endereço não autorizado." }, 403);
      }
      if (request.method !== "POST") {
        return apiResponse({ ok: false, error: "Método não permitido." }, 405, { Allow: "POST" });
      }
      return secureApiResponse(await onRequestPost({ request, env }));
    }
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return apiResponse({ ok: false, error: "Recurso não encontrado." }, 404);
    }
    return env.ASSETS.fetch(request);
  }
};
