import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export const AGENTS_MD_MAX_BYTES = 214;

const POSITIVE_LETTER_SPACING_RE = /letter-spacing\s*:\s*([^;}\n]+)/gi;
const KEYFRAMES_HEADER_RE = /@keyframes\s+[^{]+\{/g;
const FILTER_BLUR_RE = /filter\s*:\s*[^;}\n]*blur\s*\(/i;
const DASH_RE = /[\u2013\u2014]/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const PRERELEASE_RE = /-(?:canary|preview|beta|rc|alpha|next|experimental)\b/i;
const NON_BUN_CMD_RE = /\b(?:npm|npx|yarn|pnpm)\s+/;

export const BANNED_PACKAGES = new Set([
  'gsap',
  'lenis',
  'framer-motion',
  'motion',
  'three',
  '@react-three/fiber',
  '@react-three/drei',
  'locomotive-scroll',
]);

function extractKeyframesBlocks(css) {
  const blocks = [];
  KEYFRAMES_HEADER_RE.lastIndex = 0;
  for (const match of css.matchAll(KEYFRAMES_HEADER_RE)) {
    const start = match.index + match[0].length;
    let depth = 1;
    let i = start;
    while (i < css.length && depth > 0) {
      if (css[i] === '{') depth += 1;
      else if (css[i] === '}') depth -= 1;
      i += 1;
    }
    blocks.push(css.slice(start, Math.max(start, i - 1)));
  }
  return blocks;
}

export function checkCssGuards(cssText) {
  const errors = [];
  const stripped = cssText.replace(/\/\*[\s\S]*?\*\//g, '');

  for (const match of stripped.matchAll(POSITIVE_LETTER_SPACING_RE)) {
    const val = match[1].trim();
    if (/^(?:normal|inherit|initial|unset|revert)$/i.test(val)) continue;
    if (val.startsWith('-')) continue;
    if (/^0(?:\.0+)?(?:[a-z%]+)?$/i.test(val)) continue;
    errors.push(`Positive letter-spacing is forbidden in CSS: "${match[0].trim()}"`);
  }

  for (const body of extractKeyframesBlocks(stripped)) {
    if (FILTER_BLUR_RE.test(body)) {
      errors.push('Do not animate filter: blur() inside @keyframes.');
    }
  }

  if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(stripped)) {
    errors.push('CSS must include @media (prefers-reduced-motion: reduce).');
  }

  if (!/:root\s*,\s*\.dark\s*\{/.test(stripped)) {
    errors.push('Site is dark-only: keep a single unified :root, .dark token palette.');
  }

  return errors;
}

export function checkCopyText(text, label = 'copy') {
  const errors = [];
  if (DASH_RE.test(text)) {
    errors.push(`${label}: contains em or en dash. Use a plain hyphen, comma, colon, or new sentence.`);
  }
  if (EMOJI_RE.test(text)) {
    errors.push(`${label}: contains decorative emoji.`);
  }
  return errors;
}

export function checkPackageJson(pkg) {
  const errors = [];

  if (!String(pkg.packageManager ?? '').startsWith('bun@')) {
    errors.push('package.json must declare a bun@ packageManager.');
  }

  const depBuckets = [
    ['dependencies', pkg.dependencies ?? {}],
    ['devDependencies', pkg.devDependencies ?? {}],
    ['overrides', pkg.overrides ?? {}],
  ];
  for (const [bucket, map] of depBuckets) {
    for (const [name, version] of Object.entries(map)) {
      if (PRERELEASE_RE.test(String(version))) {
        errors.push(`${bucket}.${name} uses prerelease version "${version}". Use stable releases only.`);
      }
      if (bucket !== 'overrides' && BANNED_PACKAGES.has(name)) {
        errors.push(`${bucket}.${name} is banned (no scroll-jacking, three.js, or heavy animation libraries).`);
      }
    }
  }

  for (const [scriptName, cmd] of Object.entries(pkg.scripts ?? {})) {
    if (NON_BUN_CMD_RE.test(String(cmd))) {
      errors.push(`scripts.${scriptName} must use bun instead of npm/npx/yarn/pnpm.`);
    }
  }

  const typecheckCmd = String(pkg.scripts?.typecheck ?? '');
  if (!typecheckCmd.includes('.next/dev/types') || !typecheckCmd.includes('tsc --noEmit')) {
    errors.push('scripts.typecheck must clear stale .next/dev/types before running tsc --noEmit.');
  }

  return errors;
}

export function checkAgentsBudget(content, maxBytes = AGENTS_MD_MAX_BYTES) {
  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes > maxBytes) {
    return [`AGENTS.md is ${bytes} B, exceeding budget of ${maxBytes} B.`];
  }
  return [];
}

export function checkDesignPrimitives(buttonText, stylesText) {
  const errors = [];

  if (!/default\s*:\s*['"][^'"]*\b(?:min-)?h-11\b/.test(buttonText)) {
    errors.push('components/ui/button.tsx default size must keep >= 44px touch height (h-11 / min-h-11).');
  }
  if (!/icon\s*:\s*['"][^'"]*\bh-11\b[^'"]*\bw-11\b/.test(buttonText)) {
    errors.push('components/ui/button.tsx icon size must keep >= 44x44px touch target (h-11 w-11).');
  }
  const variantMatches = [...buttonText.matchAll(/\b(?:default|destructive|outline|secondary|ghost|link)\s*:\s*\n?\s*['"]([^'"]+)['"]/g)];
  for (const [, cls] of variantMatches) {
    if (/\bhover:/.test(cls) && !/\bfocus-visible:/.test(cls)) {
      errors.push(`components/ui/button.tsx hover variant missing focus-visible parity: "${cls}"`);
    }
  }

  const linkButtonMatch = /button\s*:\s*["']([^"']+)["']/.exec(stylesText);
  if (!linkButtonMatch || !/\b(?:min-)?h-11\b/.test(linkButtonMatch[1])) {
    errors.push('lib/styles.ts LINK_STYLES.button must keep >= 44px touch height (min-h-11 / h-11).');
  }
  for (const [, cls] of stylesText.matchAll(/:\s*["']([^"']+)["']/g)) {
    if (/\bhover:/.test(cls) && !/\b(?:focus-visible|focus-within):/.test(cls)) {
      errors.push(`lib/styles.ts hover style missing focus-visible/focus-within parity: "${cls}"`);
    }
  }

  return errors;
}

export function walkFiles(dir, predicate) {
  const results = [];
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

export function checkRepoInvariants(repoRoot) {
  const errors = [];

  // 1. Tailwind 4 CSS-only config: forbid tailwind.config.*
  for (const name of ['tailwind.config.js', 'tailwind.config.cjs', 'tailwind.config.mjs', 'tailwind.config.ts']) {
    if (existsSync(path.join(repoRoot, name))) {
      errors.push(`Remove ${name}: Tailwind 4 is configured via @theme in app/globals.css.`);
    }
  }

  // 2. Bun-only lockfiles
  for (const lockfile of ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml']) {
    if (existsSync(path.join(repoRoot, lockfile))) {
      errors.push(`Remove ${lockfile}: use bun.lock only.`);
    }
  }

  // 3. CSS guards
  const globalsPath = path.join(repoRoot, 'app/globals.css');
  errors.push(...checkCssGuards(readFileSync(globalsPath, 'utf8')));
  for (const cssFile of walkFiles(path.join(repoRoot, 'styles'), (p) => p.endsWith('.css'))) {
    const text = readFileSync(cssFile, 'utf8');
    if (text.trim()) {
      for (const match of text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(POSITIVE_LETTER_SPACING_RE)) {
        const val = match[1].trim();
        if (!/^(?:normal|inherit|initial|unset|revert)$/i.test(val) && !val.startsWith('-') && !/^0(?:\.0+)?(?:[a-z%]+)?$/i.test(val)) {
          errors.push(`${path.relative(repoRoot, cssFile)}: positive letter-spacing "${match[0].trim()}"`);
        }
      }
    }
  }

  // 4. Dark-only <html> in app/layout.tsx
  const layoutText = readFileSync(path.join(repoRoot, 'app/layout.tsx'), 'utf8');
  if (!/<html[^>]*className=\{`dark\s/.test(layoutText) && !/<html[^>]*className="[^"]*\bdark\b/.test(layoutText)) {
    errors.push('app/layout.tsx must keep the dark class on <html>.');
  }

  // 5. Content copy (MDX + messages JSON)
  for (const mdx of walkFiles(path.join(repoRoot, 'content'), (p) => p.endsWith('.mdx') || p.endsWith('.md'))) {
    errors.push(...checkCopyText(readFileSync(mdx, 'utf8'), path.relative(repoRoot, mdx)));
  }
  for (const msg of walkFiles(path.join(repoRoot, 'messages'), (p) => p.endsWith('.json'))) {
    errors.push(...checkCopyText(readFileSync(msg, 'utf8'), path.relative(repoRoot, msg)));
  }

  // 6. package.json guards
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  errors.push(...checkPackageJson(pkg));

  // 7. CI workflows & shell scripts use bun only
  for (const wf of walkFiles(path.join(repoRoot, '.github/workflows'), (p) => p.endsWith('.yml') || p.endsWith('.yaml'))) {
    const content = readFileSync(wf, 'utf8');
    if (NON_BUN_CMD_RE.test(content)) {
      errors.push(`${path.relative(repoRoot, wf)}: use bun instead of npm/npx/yarn/pnpm.`);
    }
  }
  for (const sh of walkFiles(path.join(repoRoot, 'scripts'), (p) => p.endsWith('.sh'))) {
    const content = readFileSync(sh, 'utf8');
    if (NON_BUN_CMD_RE.test(content)) {
      errors.push(`${path.relative(repoRoot, sh)}: use bun instead of npm/npx/yarn/pnpm.`);
    }
  }

  // 8. next.config.js disables Next.js auto-injected AGENTS.md rules block
  const nextConfigText = readFileSync(path.join(repoRoot, 'next.config.js'), 'utf8');
  if (!/\bagentRules\s*:\s*false\b/.test(nextConfigText)) {
    errors.push('next.config.js must set agentRules: false so next dev does not re-inject boilerplate into AGENTS.md.');
  }

  // 9. UI primitives preserve >= 44px touch targets and hover/focus parity
  const buttonPath = path.join(repoRoot, 'components/ui/button.tsx');
  const stylesPath = path.join(repoRoot, 'lib/styles.ts');
  if (existsSync(buttonPath) && existsSync(stylesPath)) {
    errors.push(...checkDesignPrimitives(readFileSync(buttonPath, 'utf8'), readFileSync(stylesPath, 'utf8')));
  }

  // 10. AGENTS.md size ratchet + CLAUDE.md pointer
  const agentsPath = path.join(repoRoot, 'AGENTS.md');
  errors.push(...checkAgentsBudget(readFileSync(agentsPath, 'utf8')));
  const claudePath = path.join(repoRoot, 'CLAUDE.md');
  if (!existsSync(claudePath) || readFileSync(claudePath, 'utf8').trim() !== '@AGENTS.md') {
    errors.push('CLAUDE.md must stay a single-line pointer "@AGENTS.md".');
  }

  return errors;
}
