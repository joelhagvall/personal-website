// Adds a per-page CSP meta tag that allows only the inline scripts the build itself wrote.
// The static export has no nonces, so the Worker CSP header has to allow inline scripts.
// This meta policy is enforced on top of it and narrows inline scripts to these hashes.
import { createHash } from "crypto";

const SCRIPT_RE = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const NON_JS_TYPE = /\stype=["']?(?!(?:text\/javascript|application\/javascript|module)(?:["'\s>;]|$))[^"'\s>]+/i;
const HEAD_OPEN_RE = /<head(\s[^>]*)?>/i;
const HEAD_SECTION_RE = /<head(?:\s[^>]*)?>[\s\S]*?<\/head>/i;
const CSP_META_RE = /<meta\s[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/i;

export function inlineScriptHashes(html: string): string[] {
  const hashes = new Set<string>();
  for (const [, attrs = "", body = ""] of html.matchAll(SCRIPT_RE)) {
    if (/\ssrc=/i.test(attrs) || NON_JS_TYPE.test(attrs) || body === "") continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  return [...hashes];
}

export function hasHeadCspMeta(html: string): boolean {
  const head = HEAD_SECTION_RE.exec(html)?.[0];
  return head ? CSP_META_RE.test(head) : false;
}

export function addCspMeta(html: string): string {
  if (hasHeadCspMeta(html)) return html;
  if (!HEAD_OPEN_RE.test(html)) {
    throw new Error("Cannot inject CSP meta tag: missing <head> element");
  }
  const policy = ["script-src 'self'", ...inlineScriptHashes(html)].join(" ");
  return html.replace(
    HEAD_OPEN_RE,
    (head) => `${head}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`
  );
}
