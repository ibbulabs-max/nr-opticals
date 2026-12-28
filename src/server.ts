import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

/**
 * Temporary public-site pause.
 * Only HTML document navigations are intercepted; the application source,
 * assets, API routes, database, and existing project files remain untouched.
 */
function renderMaintenancePage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="theme-color" content="#071326" />
  <title>Temporarily Unavailable | NR Optical</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; color: #f5f8ff; background: radial-gradient(ellipse at 50% 0%, rgba(30,105,220,.22), transparent 48%), #071326; display: grid; place-items: center; padding: 28px 18px; }
    .shell { width: min(100%, 680px); text-align: center; }
    .brand { display: inline-flex; align-items: center; gap: 11px; margin-bottom: 54px; color: #fff; font-size: 17px; font-weight: 750; letter-spacing: .13em; }
    .brand-mark { width: 36px; height: 36px; display: grid; place-items: center; border: 1px solid rgba(130,180,255,.36); border-radius: 12px; color: #8abaff; background: rgba(37,111,220,.13); font-size: 17px; font-weight: 800; letter-spacing: -.08em; }
    .panel { position: relative; overflow: hidden; padding: clamp(30px, 7vw, 58px) clamp(22px, 6vw, 54px); border: 1px solid rgba(148,178,220,.17); border-radius: 28px; background: linear-gradient(145deg, rgba(18,38,68,.94), rgba(10,25,47,.94)); box-shadow: 0 30px 100px rgba(0,0,0,.34), inset 0 1px rgba(255,255,255,.05); }
    .panel:before { content: ""; position: absolute; width: 260px; height: 260px; top: -190px; left: calc(50% - 130px); border-radius: 50%; background: #2878e8; filter: blur(85px); opacity: .22; pointer-events: none; }
    .icon-wrap { position: relative; width: 82px; height: 82px; margin: 0 auto 28px; display: grid; place-items: center; border: 1px solid rgba(111,166,255,.28); border-radius: 25px; background: linear-gradient(145deg, rgba(40,120,232,.2), rgba(40,120,232,.06)); color: #8dbdff; }
    .icon-wrap svg { width: 38px; height: 38px; }
    .eyebrow { margin: 0 0 14px; color: #83b5ff; font-size: 11px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; }
    h1 { position: relative; margin: 0; font-size: clamp(29px, 6vw, 43px); line-height: 1.13; letter-spacing: -.045em; font-weight: 760; }
    .message { max-width: 470px; margin: 19px auto 0; color: #aabbd2; font-size: 15px; line-height: 1.75; }
    .status { display: inline-flex; align-items: center; gap: 9px; margin-top: 30px; padding: 10px 14px; border: 1px solid rgba(255,190,105,.2); border-radius: 999px; color: #f2c98e; background: rgba(178,112,32,.09); font-size: 12px; font-weight: 650; letter-spacing: .02em; }
    .status-dot { width: 7px; height: 7px; border-radius: 50%; background: #e8ae5f; box-shadow: 0 0 12px rgba(232,174,95,.65); }
    .actions { margin-top: 30px; }
    button { min-height: 48px; padding: 0 23px; border: 0; border-radius: 13px; color: #071326; background: #a9ccff; font: inherit; font-size: 14px; font-weight: 750; cursor: pointer; transition: transform .18s ease, background .18s ease; }
    button:hover { transform: translateY(-2px); background: #c3dcff; }
    button:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
    .hint { margin: 17px 0 0; color: #71849f; font-size: 12px; }
    footer { margin-top: 25px; color: #61738d; font-size: 11px; letter-spacing: .04em; }
    @media (max-width: 480px) { .brand { margin-bottom: 35px; } .panel { border-radius: 22px; } }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  </style>
</head>
<body>
  <main class="shell">
    <div class="brand"><span class="brand-mark" aria-hidden="true">NR</span><span>NR OPTICAL</span></div>
    <section class="panel" aria-labelledby="page-title">
      <div class="icon-wrap" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3.5 2.9 19.2a1.1 1.1 0 0 0 1 1.7h16.2a1.1 1.1 0 0 0 1-1.7L12 3.5Z"/>
          <path d="M12 9v4.8M12 17.2h.01"/>
        </svg>
      </div>
      <p class="eyebrow">Service temporarily unavailable</p>
      <h1 id="page-title">This page can’t load right now.</h1>
      <p class="message">This page can’t load due to a temporary server issue. Our service is currently unavailable. Please try again in a little while.</p>
      <div class="status"><span class="status-dot"></span>Temporary service interruption</div>
      <div class="actions"><button type="button" onclick="window.location.reload()">Try again</button></div>
      <p class="hint">If the issue continues, please check back later.</p>
    </section>
    <footer>© NR Optical · We appreciate your patience.</footer>
  </main>
</body>
</html>`;
}

function isHtmlDocumentNavigation(request: Request): boolean {
  return (
    (request.method === "GET" || request.method === "HEAD") &&
    (request.headers.get("accept") ?? "").includes("text/html")
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Serve the same temporary-unavailable screen for every public page URL.
    // Non-document requests (API calls and static assets) continue through the app normally.
    if (isHtmlDocumentNavigation(request)) {
      return new Response(request.method === "HEAD" ? null : renderMaintenancePage(), {
        status: 503,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store, max-age=0",
          "retry-after": "300",
          "x-robots-tag": "noindex, nofollow",
        },
      });
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
