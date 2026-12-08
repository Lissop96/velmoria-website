// Wiki-Sperre (08.12.): Das Wiki ist noch in Arbeit. Nur wer den Freischalt-Link kennt, sieht es.
// Freischalten: https://velmoria.me/wiki/?zugang=<WIKI_KEY>  → Cookie (180 Tage) auf diesem Gerät.
// Der Schlüssel steht NUR in Netlify (Site configuration → Environment variables → WIKI_KEY), nie im Repo.
// Fehlt WIKI_KEY, sehen ALLE die „In Arbeit“-Seite (sicherer Standard).
import type { Config, Context } from "https://edge.netlify.com";

const COOKIE = "velmoria_wiki";

async function sha(text: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("velmoria-wiki:" + text));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const IN_ARBEIT = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Velmoria Wiki – in Arbeit</title>
<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="stylesheet" href="/assets/site.css"></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1b1730;color:#E6E1F5;font-family:system-ui,sans-serif;text-align:center">
<main style="max-width:520px;padding:32px">
<img src="/assets/logo.webp" alt="Velmoria" style="max-width:220px;width:60%;margin-bottom:24px">
<h1 style="margin:0 0 12px">Das Wiki ist noch in Arbeit</h1>
<p style="font-size:17px;line-height:1.5;margin:0 0 24px">Wir schreiben gerade alles für dich auf. Schau bald wieder vorbei!</p>
<a href="/" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#E6B84A;color:#2B2A3A;font-weight:700;text-decoration:none">Zur Startseite</a>
</main></body></html>`;

export default async (req: Request, context: Context) => {
  const key = Netlify.env.get("WIKI_KEY") || "";
  const url = new URL(req.url);
  if (key) {
    const want = await sha(key);
    const given = url.searchParams.get("zugang");
    if (given !== null) {
      if (sameText(await sha(given), want)) {
        url.searchParams.delete("zugang");
        return new Response(null, {
          status: 302,
          headers: {
            "Location": url.pathname + (url.search || ""),
            "Set-Cookie": `${COOKIE}=${want}; Path=/wiki; Max-Age=15552000; HttpOnly; Secure; SameSite=Lax`,
            "Cache-Control": "no-store",
          },
        });
      }
    } else if (sameText(context.cookies.get(COOKIE) || "", want)) {
      const res = await context.next();
      const h = new Headers(res.headers);
      h.set("Cache-Control", "private, no-store");
      h.set("X-Robots-Tag", "noindex");
      return new Response(res.body, { status: res.status, headers: h });
    }
  }
  return new Response(IN_ARBEIT, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
};

export const config: Config = { path: ["/wiki", "/wiki/*"] };
