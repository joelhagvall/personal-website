// Cloudflare Worker entrypoint for joelhagvall.com (configured in wrangler.jsonc).
// All routing, content negotiation, and security headers live in scripts/site-http.ts.
import { handleSiteRequest, type AssetFetcher } from "../scripts/site-http";

interface Env {
  ASSETS: AssetFetcher;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleSiteRequest(request, env.ASSETS);
  },
};

export default worker;
