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
  <meta name="theme-color" content="#ffffff" />
  <title>503 Service Unavailable</title>
  <style>
    * { box-sizing: border-box; }
    html { background: #fff; }
    body {
      margin: 0;
      min-height: 100vh;
      padding: 72px 24px;
      color: #202124;
      background: #fff;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    main { width: min(100%, 680px); margin: 0 auto; }
    .symbol {
      width: 42px;
      height: 42px;
      margin-bottom: 34px;
      color: #5f6368;
    }
    .code {
      margin: 0 0 12px;
      color: #5f6368;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: .02em;
    }
    h1 {
      margin: 0;
      color: #202124;
      font-size: clamp(27px, 5vw, 34px);
      line-height: 1.25;
      font-weight: 500;
      letter-spacing: -.55px;
    }
    .message {
      max-width: 590px;
      margin: 18px 0 0;
      color: #5f6368;
      font-size: 15px;
      line-height: 1.65;
    }
    .details {
      margin-top: 30px;
      padding-top: 18px;
      border-top: 1px solid #e8eaed;
      color: #5f6368;
      font-size: 13px;
      line-height: 1.6;
    }
    .actions { margin-top: 28px; }
    button {
      min-height: 38px;
      padding: 0 17px;
      border: 1px solid #dadce0;
      border-radius: 4px;
      color: #202124;
      background: #fff;
      font: 500 14px Arial, Helvetica, sans-serif;
      cursor: pointer;
    }
    button:hover { background: #f8f9fa; border-color: #c6c9cc; }
    button:focus-visible { outline: 2px solid #1a73e8; outline-offset: 2px; }
    @media (max-width: 480px) {
      body { padding: 54px 25px; }
      .symbol { margin-bottom: 28px; }
    }
  </style>
</head>
<body>
  <main>
    <svg class="symbol" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="5" y="8" width="38" height="32" rx="3" stroke="currentColor" stroke-width="1.8"/>
      <path d="M5 17h38" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="11" cy="12.5" r="1" fill="currentColor"/>
      <circle cx="16" cy="12.5" r="1" fill="currentColor"/>
      <path d="M24 23v8m0 4h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
    <p class="code">HTTP ERROR 503</p>
    <h1>Service Unavailable</h1>
    <p class="message">The server is temporarily unable to handle your request. This may be due to scheduled maintenance or a temporary increase in traffic. Please try again in a few minutes.</p>
    <div class="details">If the problem persists, contact the website administrator.</div>
    <div class="actions">
      <button type="button" onclick="window.location.reload()">Reload</button>
    </div>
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
