import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Linter } from 'eslint';
import parser from '@typescript-eslint/parser';
import { uiPatterns } from './ui-patterns.mjs';
import { existsSync, readFileSync } from 'node:fs';

function lint(code, baseline = {}) {
  return new Linter().verify(code, [{
    files: ['**/*.tsx'],
    linterOptions: { noInlineConfig: true },
    languageOptions: { parser, parserOptions: { sourceType: 'module', ecmaVersion: 'latest' } },
    plugins: { local: { rules: { patterns: uiPatterns(baseline) } } },
    rules: { 'local/patterns': 'error' },
  }], { filename: 'components/Example.tsx' });
}

test('new effects, aliased React effects and component timers fail with an alternative', () => {
  for (const code of [
    'import {useEffect} from "react"; useEffect(() => {}, []);',
    'import {useEffect as afterRender} from "react"; afterRender(() => {}, []);',
    'import * as R from "react"; R.useLayoutEffect(() => {}, []);',
    'setTimeout(() => {}, 1);',
    'window["setTimeout"](() => {}, 1);',
    'globalThis.requestAnimationFrame(() => {});',
  ]) assert.equal(lint(code).length, 1, code);
  assert.match(lint('setTimeout(() => {}, 1);')[0].message, /named hook/);
});

test('existing allowances cannot grow or retain slack after a removal', () => {
  const baseline = { 'components/Example.tsx': { timer: 1 } };
  assert.equal(lint('setTimeout(() => {}, 1);', baseline).length, 0);
  assert.equal(lint('setTimeout(() => {}, 1); setTimeout(() => {}, 2);', baseline).length, 1);
  assert.match(lint('const count = 1;', baseline)[0].message, /Remove unused timer allowance/);
  assert.equal(lint('const count = 1;').length, 0);
});

test('clipboard writes route to the shared hook while ordinary calls remain valid', () => {
  assert.match(lint('navigator.clipboard.writeText("mail");')[0].message, /useClipboard/);
  assert.equal(lint('const copy = () => {}; copy();').length, 0);
});

test('an inline disable cannot bypass the timer guard', () => {
  const messages = lint('/* eslint-disable local/patterns */ setTimeout(() => {}, 1);');
  assert.ok(messages.some((message) => message.ruleId === 'local/patterns'));
});

test('the baseline cannot retain a deleted component or an empty allowance', () => {
  const baseline = JSON.parse(readFileSync(new URL('./ui-pattern-baseline.json', import.meta.url), 'utf8'));
  for (const [file, counts] of Object.entries(baseline)) {
    assert.ok(existsSync(file), `Remove the stale baseline for ${file}`);
    assert.ok(Object.values(counts).some((count) => count > 0), `Remove the empty baseline for ${file}`);
  }
});
