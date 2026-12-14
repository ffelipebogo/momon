// O diário não entra neste cache. Rotas autenticadas e documentos vão sempre à rede.
const SHELL_CACHE = "momon-shell-v1";

const SENSITIVE_PREFIXES = [
  "/inicio",
  "/peso",
  "/alimentacao",
  "/hidratacao",
  "/sintomas",
  "/lembretes",
  "/relatorios",
  "/tratamento",
  "/perfil",
  "/comecar",
  "/redefinir-senha",
  "/entrar",
  "/criar-conta",
  "/recuperar-senha",
  "/auth",
];

function isSensitive(url) {
  const path = url.pathname;
  return SENSITIVE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function isShellAsset(url) {
  if (url.origin !== self.location.origin) return false;
  if (isSensitive(url)) return false;
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/pwa-icon/");
}

function offlineDocument() {
  return new Response(
    "<!doctype html><html lang=pt-BR><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><title>Momon</title><p>Sem rede. O diário não fica neste aparelho.</p></html>",
    {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    },
  );
}

async function networkOnly(request) {
  try {
    return await fetch(request);
  } catch (error) {
    if (request.mode === "navigate") return offlineDocument();
    throw error;
  }
}

async function shellFromCache(request) {
  const url = new URL(request.url);
  if (isSensitive(url) || request.mode === "navigate") return networkOnly(request);

  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  const type = response.headers.get("content-type") ?? "";
  if (response.ok && response.type === "basic" && !type.includes("text/html") && !response.headers.has("set-cookie")) {
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.map(async (name) => {
          if (name !== SHELL_CACHE) {
            await caches.delete(name);
            return;
          }
          const cache = await caches.open(name);
          const keys = await cache.keys();
          await Promise.all(
            keys.map(async (request) => {
              const url = new URL(request.url);
              if (isSensitive(url) || !isShellAsset(url)) await cache.delete(request);
            }),
          );
        }),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate" || request.destination === "document" || isSensitive(url) || !isShellAsset(url)) {
    event.respondWith(networkOnly(request));
    return;
  }

  event.respondWith(shellFromCache(request));
});
