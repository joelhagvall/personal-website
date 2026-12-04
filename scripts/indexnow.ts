// Submits every canonical URL in the live sitemap to IndexNow (Bing, ChatGPT
// Search, Copilot, DuckDuckGo, Yandex, Seznam, Naver).
// Usage: bun run indexnow [https://joelhagvall.com]
const INDEXNOW_KEY = "a8c4e91f7b2d4063a5f19e3c8d4b72e6";
const DEFAULT_SITE = "https://joelhagvall.com";

function extractLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1]?.trim() ?? "")
    .filter(Boolean);
}

async function fetchSitemapUrls(site: string): Promise<string[]> {
  const indexRes = await fetch(`${site}/sitemap.xml`);
  if (!indexRes.ok) {
    throw new Error(`Failed to fetch ${site}/sitemap.xml: HTTP ${indexRes.status}`);
  }
  const indexXml = await indexRes.text();
  const locs = extractLocs(indexXml);

  if (indexXml.includes("<sitemapindex")) {
    const nested = await Promise.all(
      locs.map(async (sitemapUrl) => {
        const res = await fetch(sitemapUrl);
        if (!res.ok) {
          throw new Error(`Failed to fetch ${sitemapUrl}: HTTP ${res.status}`);
        }
        return extractLocs(await res.text());
      })
    );
    return [...new Set(nested.flat())];
  }

  return [...new Set(locs)];
}

async function main() {
  const site = (process.argv[2] ?? DEFAULT_SITE).replace(/\/+$/, "");
  const host = new URL(site).hostname;
  const urlList = await fetchSitemapUrls(site);

  if (urlList.length === 0) {
    throw new Error(`No URLs found in ${site}/sitemap.xml`);
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${site}/${INDEXNOW_KEY}.txt`,
      urlList,
    }),
  });

  console.log(`IndexNow: ${urlList.length} URLs submitted -> HTTP ${res.status}`);
  if (res.status !== 200 && res.status !== 202) {
    const body = await res.text();
    throw new Error(`IndexNow rejected submission (${res.status}): ${body}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
