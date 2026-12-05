import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Linter } from 'eslint';
import parser from '@typescript-eslint/parser';
import { designClasses, siteCopy } from './design-rules.mjs';

function lint(code, rules = { 'local/design-classes': 'error', 'local/site-copy': 'error' }) {
  return new Linter().verify(
    code,
    [
      {
        files: ['**/*.tsx'],
        linterOptions: { noInlineConfig: true },
        languageOptions: {
          parser,
          parserOptions: { sourceType: 'module', ecmaVersion: 'latest', ecmaFeatures: { jsx: true } },
        },
        plugins: { local: { rules: { 'design-classes': designClasses, 'site-copy': siteCopy } } },
        rules,
      },
    ],
    { filename: 'components/Example.tsx' }
  );
}

test('wide letter-spacing fails while normal and tight tracking pass', () => {
  for (const bad of [
    '<span className="uppercase tracking-wide">Tag</span>;',
    '<span className="tracking-wider text-xs">Tag</span>;',
    '<span className="md:tracking-widest">Tag</span>;',
    '<span className="tracking-[0.08em]">Tag</span>;',
    '<span className="tracking-[2px]">Tag</span>;',
  ]) {
    const msgs = lint(bad);
    assert.equal(msgs.length, 1, bad);
    assert.match(msgs[0].message, /letter-spacing/);
  }
  for (const good of [
    '<h2 className="text-2xl font-semibold tracking-tight">Title</h2>;',
    '<span className="tracking-normal">Meta</span>;',
    '<span className="tracking-[-0.02em]">Tight</span>;',
    '<span className="tracking-[0]">Zero</span>;',
  ]) {
    assert.equal(lint(good).length, 0, good);
  }
});

test('raw text-white, text-gray-* and hex classes fail while theme tokens pass', () => {
  for (const bad of [
    '<p className="text-white">Hi</p>;',
    '<p className="hover:text-white/90">Hi</p>;',
    '<p className="text-gray-400">Hi</p>;',
    '<span className="text-[#FF4500]">Icon</span>;',
    '<div className="bg-[#111111]">Box</div>;',
  ]) {
    assert.equal(lint(bad).length, 1, bad);
  }
  for (const good of [
    '<div className="bg-white/10 border-white/10 text-foreground/80">Card</div>;',
    '<span className="text-brand-reddit">Icon</span>;',
    'const fill = "#ffffff";',
  ]) {
    assert.equal(lint(good).length, 0, good);
  }
});

test('outline-none or outline-hidden without a focus ring fails', () => {
  assert.equal(lint('<button className="focus:outline-hidden">Click</button>;').length, 1);
  assert.equal(lint('<button className="outline-none hover:bg-white/10">Click</button>;').length, 1);
  assert.equal(
    lint('<button className={cn("focus:outline-hidden", active && "bg-white/10")}>Click</button>;').length,
    1
  );
  assert.equal(
    lint('<button className="focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">Click</button>;').length,
    0
  );
  assert.equal(
    lint('<button className={cn("focus:outline-hidden", "focus-visible:ring-2")}>Click</button>;').length,
    0
  );
  assert.equal(
    lint('const btn = cva("focus-visible:outline-hidden focus-visible:ring-2");').length,
    0
  );
  assert.equal(lint('const btn = cva("focus-visible:outline-hidden");').length, 1);
});

test('em dashes, en dashes and decorative emoji fail in site copy while plain hyphens pass', () => {
  assert.match(lint('<p>Hello \u2014 world</p>;')[0].message, /em or en dashes/);
  assert.match(lint('const copy = "2024 \u2013 2026";')[0].message, /em or en dashes/);
  assert.match(lint('const copy = `A \u2014 B`;')[0].message, /em or en dashes/);
  assert.match(lint('<p>Ship fast \u{1F680}</p>;')[0].message, /emoji/);
  assert.match(lint('const title = "\u2728 New";')[0].message, /emoji/);

  assert.equal(lint('<p>2024 - 2026: plain hyphen, comma.</p>;').length, 0);
  assert.equal(lint('// comment with \u2014 em dash is fine\nconst ok = "plain";').length, 0);
});

test('heavy drop shadows fail while flat glass surfaces pass', () => {
  assert.match(lint('<div className="shadow-xl rounded-lg">Card</div>;')[0].message, /drop shadows/);
  assert.match(lint('<div className="hover:shadow-2xl">Card</div>;')[0].message, /drop shadows/);
  assert.equal(lint('<div className="bg-white/5 border border-white/10 shadow-sm">Card</div>;').length, 0);
});

test('inline disable comments cannot bypass design or copy rules', () => {
  const msgs = lint('/* eslint-disable local/design-classes */ <p className="tracking-wider">Hi</p>;');
  assert.ok(msgs.some((m) => m.ruleId === 'local/design-classes'));
});
