import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkAgentsBudget,
  checkCopyText,
  checkCssGuards,
  checkDesignPrimitives,
  checkPackageJson,
  checkRepoInvariants,
} from './repo-guards.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('live repository passes all structural, CSS, copy, package and AGENTS.md budget guards', () => {
  const errors = checkRepoInvariants(repoRoot);
  assert.deepEqual(errors, []);
});

test('CSS guards reject positive letter-spacing, animated filter blur, missing reduced-motion and light palette split', () => {
  const validCss = `
    :root, .dark { --background: 0 0% 3.9%; }
    .tight { letter-spacing: -0.02em; }
    .zero { letter-spacing: 0; }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }
  `;
  assert.deepEqual(checkCssGuards(validCss), []);

  assert.ok(checkCssGuards(validCss + '\n.wide { letter-spacing: 0.08em; }').some((e) => /letter-spacing/.test(e)));
  assert.ok(
    checkCssGuards(validCss + '\n@keyframes bad { from { filter: blur(4px); } to { filter: blur(0); } }').some((e) =>
      /filter: blur/.test(e)
    )
  );
  assert.ok(checkCssGuards(':root, .dark { --background: 0 0% 3.9%; }').some((e) => /prefers-reduced-motion/.test(e)));
  assert.ok(checkCssGuards(':root { --background: 0 0% 100%; } @media (prefers-reduced-motion: reduce) {}').some((e) => /dark-only/.test(e)));
});

test('copy guards reject em dashes, en dashes and decorative emoji', () => {
  assert.deepEqual(checkCopyText('Plain hyphen - colon: comma, period.', 'blog.mdx'), []);
  assert.ok(checkCopyText('Hello \u2014 world', 'blog.mdx').some((e) => /em or en dash/.test(e)));
  assert.ok(checkCopyText('2024 \u2013 2026', 'blog.mdx').some((e) => /em or en dash/.test(e)));
  assert.ok(checkCopyText('Fast \u{1F680}', 'blog.mdx').some((e) => /emoji/.test(e)));
});

test('package.json guards reject prereleases, banned libraries, non-bun tools and unsafe typecheck', () => {
  const good = {
    packageManager: 'bun@1.3.3',
    scripts: { typecheck: 'bun -e "require(\'node:fs\').rmSync(\'.next/dev/types\', { recursive: true, force: true })" && tsc --noEmit' },
    dependencies: { next: '16.4.6', react: '19.3.1' },
    devDependencies: { eslint: '^10' },
  };
  assert.deepEqual(checkPackageJson(good), []);

  assert.ok(
    checkPackageJson({ ...good, dependencies: { next: '16.5.0-canary.1' } }).some((e) => /prerelease/.test(e))
  );
  assert.ok(
    checkPackageJson({ ...good, dependencies: { gsap: '^3.12.0' } }).some((e) => /banned/.test(e))
  );
  assert.ok(
    checkPackageJson({ ...good, dependencies: { three: '^0.170.0' } }).some((e) => /banned/.test(e))
  );
  assert.ok(
    checkPackageJson({ ...good, scripts: { ...good.scripts, check: 'npm run lint' } }).some((e) => /bun instead/.test(e))
  );
  assert.ok(
    checkPackageJson({ ...good, scripts: { typecheck: 'tsc --noEmit' } }).some((e) => /\.next\/dev\/types/.test(e))
  );
});

test('AGENTS.md budget guard fails when size grows past cap', () => {
  assert.deepEqual(checkAgentsBudget('short', 10), []);
  assert.ok(checkAgentsBudget('x'.repeat(11), 10).some((e) => /exceeding budget/.test(e)));
});

test('design primitive guard rejects undersized touch targets and hover without focus parity', () => {
  const goodBtn = `
    default: 'bg-primary hover:bg-primary/90 focus-visible:bg-primary/90',
    default: 'h-11 px-4',
    icon: 'h-11 w-11',
  `;
  const goodStyles = `
    default: "bg-primary/5 hover:bg-primary/10 focus-within:bg-primary/10",
    button: "inline-flex min-h-11 items-center hover:bg-primary/20 focus-visible:bg-primary/20",
  `;
  assert.deepEqual(checkDesignPrimitives(goodBtn, goodStyles), []);

  const badBtn = `
    outline: 'border hover:bg-accent',
    default: 'h-9 px-3',
    icon: 'h-9 w-9',
  `;
  const badStyles = `
    button: "inline-flex py-2 hover:bg-primary/20",
  `;
  const errs = checkDesignPrimitives(badBtn, badStyles);
  assert.ok(errs.some((e) => /default size/.test(e)));
  assert.ok(errs.some((e) => /icon size/.test(e)));
  assert.ok(errs.some((e) => /hover variant/.test(e)));
  assert.ok(errs.some((e) => /LINK_STYLES\.button/.test(e)));
  assert.ok(errs.some((e) => /lib\/styles\.ts hover style/.test(e)));
});

test('checkRepoInvariants rejects planted tailwind config, npm lockfile, missing agentRules:false, missing dark html and bad CLAUDE.md', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'repo-guards-'));
  try {
    mkdirSync(path.join(tmp, 'app'), { recursive: true });
    mkdirSync(path.join(tmp, 'content'), { recursive: true });
    mkdirSync(path.join(tmp, 'messages'), { recursive: true });
    mkdirSync(path.join(tmp, '.github/workflows'), { recursive: true });
    mkdirSync(path.join(tmp, 'scripts'), { recursive: true });

    writeFileSync(path.join(tmp, 'tailwind.config.js'), 'module.exports = {};\n');
    writeFileSync(path.join(tmp, 'package-lock.json'), '{}\n');
    writeFileSync(path.join(tmp, 'app/globals.css'), ':root, .dark {} @media (prefers-reduced-motion: reduce) {}');
    writeFileSync(path.join(tmp, 'app/layout.tsx'), 'export default function L(){ return <html lang="en" />; }');
    writeFileSync(path.join(tmp, 'next.config.js'), 'module.exports = { output: "export" };\n');
    writeFileSync(
      path.join(tmp, 'package.json'),
      JSON.stringify({
        packageManager: 'bun@1.3.3',
        scripts: { typecheck: 'bun -e "require(\'node:fs\').rmSync(\'.next/dev/types\', { recursive: true, force: true })" && tsc --noEmit' },
      })
    );
    writeFileSync(path.join(tmp, 'AGENTS.md'), '# Repo\n');
    writeFileSync(path.join(tmp, 'CLAUDE.md'), 'wrong pointer\n');

    const errors = checkRepoInvariants(tmp);
    assert.ok(errors.some((e) => /tailwind\.config\.js/.test(e)));
    assert.ok(errors.some((e) => /package-lock\.json/.test(e)));
    assert.ok(errors.some((e) => /dark class/.test(e)));
    assert.ok(errors.some((e) => /agentRules: false/.test(e)));
    assert.ok(errors.some((e) => /CLAUDE\.md/.test(e)));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
