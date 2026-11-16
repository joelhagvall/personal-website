import path from 'node:path';

const effects = new Set(['useEffect', 'useLayoutEffect', 'useInsertionEffect']);
const timers = new Set(['setTimeout', 'setInterval', 'requestAnimationFrame']);
const memberName = (node) => node.computed ? node.property.value : node.property.name;

export function uiPatterns(baseline) {
  return {
    meta: {
      schema: [],
      messages: {
        effect: 'Put new effect ownership in a named hook under hooks/. Existing component effects may only shrink.',
        timer: 'Put timers in a named hook or its tested helper. Component timer debt may only shrink.',
        clipboard: 'Use hooks/useClipboard.ts for clipboard writes, feedback, request ordering and cleanup.',
        slack: 'Remove unused {{kind}} allowance for {{file}} from scripts/ui-pattern-baseline.json.',
      },
    },
    create(context) {
      const file = path.relative(context.cwd, context.filename).split(path.sep).join('/');
      const allowance = baseline[file] ?? {};
      const counts = { effect: 0, timer: 0 };
      const importedEffects = new Set();
      const reactNamespaces = new Set();
      function count(kind, node) {
        counts[kind] += 1;
        if (counts[kind] > (allowance[kind] ?? 0)) context.report({ node, messageId: kind });
      }
      return {
        ImportDeclaration(node) {
          if (node.source.value !== 'react') return;
          for (const specifier of node.specifiers) {
            if (specifier.type === 'ImportSpecifier' && effects.has(specifier.imported.name)) importedEffects.add(specifier.local.name);
            else if (specifier.type !== 'ImportSpecifier') reactNamespaces.add(specifier.local.name);
          }
        },
        CallExpression(node) {
          const callee = node.callee;
          if (callee.type === 'Identifier') {
            if (importedEffects.has(callee.name)) count('effect', node);
            if (timers.has(callee.name)) count('timer', node);
          } else if (callee.type === 'MemberExpression') {
            const name = memberName(callee);
            if (callee.object.type === 'Identifier') {
              if (reactNamespaces.has(callee.object.name) && effects.has(name)) count('effect', node);
              if (['window', 'globalThis'].includes(callee.object.name) && timers.has(name)) count('timer', node);
            }
            if (name === 'writeText' && callee.object.type === 'MemberExpression' && memberName(callee.object) === 'clipboard') {
              context.report({ node, messageId: 'clipboard' });
            }
          }
        },
        'Program:exit'(node) {
          for (const kind of Object.keys(counts)) {
            if (counts[kind] < (allowance[kind] ?? 0)) context.report({ node, messageId: 'slack', data: { kind, file } });
          }
        },
      };
    },
  };
}
