const WIDE_TRACKING_RE = /(?:^|\s)(?:[a-z0-9-]+:)*tracking-(?:wide|wider|widest)(?=$|\s)/;
const ARBITRARY_TRACKING_RE = /(?:^|\s)(?:[a-z0-9-]+:)*tracking-\[([^\]]+)\](?=$|\s)/g;
const RAW_TEXT_COLOR_RE = /(?:^|\s)(?:[a-z0-9-]+:)*text-(?:white(?:\/\d+)?|gray-\d+(?:\/\d+)?)(?=$|\s)/;
const HEX_CLASS_RE =
  /(?:^|\s)(?:[a-z0-9-]+:)*(?:text|bg|border|fill|stroke|ring|from|to|via|decoration|outline|shadow|divide|placeholder|accent|caret)-\[#[0-9a-fA-F]{3,8}\](?:\/\d+)?(?=$|\s)/;
const OUTLINE_REMOVE_RE = /(?:^|\s)(?:[a-z0-9-]+:)*outline-(?:none|hidden)(?=$|\s)/;
const FOCUS_RING_RE = /(?:^|\s)(?:[a-z0-9-]+:)*ring-(?!offset-)(?:\d|\[)/;
const HEAVY_SHADOW_RE = /(?:^|\s)(?:[a-z0-9-]+:)*shadow-(?:xl|2xl)(?=$|\s)/;
const DASH_RE = /[\u2013\u2014]/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function hasPositiveArbitraryTracking(text) {
  ARBITRARY_TRACKING_RE.lastIndex = 0;
  for (const match of text.matchAll(ARBITRARY_TRACKING_RE)) {
    const raw = match[1].trim();
    if (raw.startsWith('-')) continue;
    if (/^0(?:\.0+)?(?:[a-z%]+)?$/i.test(raw)) continue;
    return true;
  }
  return false;
}

function collectStrings(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.type === 'Literal' && typeof node.value === 'string') {
    out.push(node.value);
    return out;
  }
  if (node.type === 'TemplateLiteral') {
    for (const q of node.quasis) out.push(q.value.cooked ?? q.value.raw);
    for (const expr of node.expressions) collectStrings(expr, out);
    return out;
  }
  if (node.type === 'JSXExpressionContainer') {
    return collectStrings(node.expression, out);
  }
  if (node.type === 'CallExpression') {
    for (const arg of node.arguments) collectStrings(arg, out);
    return out;
  }
  if (node.type === 'ConditionalExpression') {
    collectStrings(node.consequent, out);
    collectStrings(node.alternate, out);
    return out;
  }
  if (node.type === 'LogicalExpression' || node.type === 'BinaryExpression') {
    collectStrings(node.left, out);
    collectStrings(node.right, out);
    return out;
  }
  if (node.type === 'ArrayExpression') {
    for (const el of node.elements) collectStrings(el, out);
    return out;
  }
  if (node.type === 'ObjectExpression') {
    for (const prop of node.properties) {
      if (prop.type === 'Property') {
        collectStrings(prop.key, out);
        collectStrings(prop.value, out);
      }
    }
    return out;
  }
  return out;
}

function isModuleSpecifier(node) {
  const parent = node.parent;
  return Boolean(
    parent &&
      (parent.type === 'ImportDeclaration' ||
        parent.type === 'ExportAllDeclaration' ||
        parent.type === 'ExportNamedDeclaration') &&
      parent.source === node
  );
}

function hasClassNameAncestor(node) {
  let cur = node.parent;
  while (cur) {
    if (cur.type === 'JSXAttribute' && cur.name?.name === 'className') return true;
    cur = cur.parent;
  }
  return false;
}

export const designClasses = {
  meta: {
    schema: [],
    messages: {
      wideTracking:
        'No wide letter-spacing (tracking-wide* or positive tracking-[...]). Use tracking-normal or tighter.',
      rawTextColor:
        'Use theme text tokens (text-foreground, text-foreground/80, text-muted-foreground) instead of raw text-white or text-gray-*.',
      hexClass:
        'Do not use hex values in class names. Define color tokens in @theme in app/globals.css.',
      outlineWithoutRing:
        'Removing focus outline (outline-none/outline-hidden) requires a visible focus ring (ring-2) in the same class list.',
      heavyShadow:
        'Avoid heavy drop shadows (shadow-xl/shadow-2xl). Keep depth flat via translucency and subtle borders.',
    },
  },
  create(context) {
    function checkClassString(node, text) {
      if (WIDE_TRACKING_RE.test(text) || hasPositiveArbitraryTracking(text)) {
        context.report({ node, messageId: 'wideTracking' });
      }
      if (RAW_TEXT_COLOR_RE.test(text)) {
        context.report({ node, messageId: 'rawTextColor' });
      }
      if (HEX_CLASS_RE.test(text)) {
        context.report({ node, messageId: 'hexClass' });
      }
      if (HEAVY_SHADOW_RE.test(text)) {
        context.report({ node, messageId: 'heavyShadow' });
      }
    }

    function checkOutlineFocus(node, combinedText) {
      if (OUTLINE_REMOVE_RE.test(combinedText) && !FOCUS_RING_RE.test(combinedText)) {
        context.report({ node, messageId: 'outlineWithoutRing' });
      }
    }

    return {
      Literal(node) {
        if (typeof node.value !== 'string' || isModuleSpecifier(node)) return;
        checkClassString(node, node.value);
        if (!hasClassNameAncestor(node) && node.parent?.type !== 'CallExpression') {
          checkOutlineFocus(node, node.value);
        }
      },
      TemplateElement(node) {
        const text = node.value.cooked ?? node.value.raw;
        checkClassString(node, text);
      },
      TemplateLiteral(node) {
        if (hasClassNameAncestor(node) || node.parent?.type === 'CallExpression') return;
        const combined = collectStrings(node).join(' ');
        checkOutlineFocus(node, combined);
      },
      JSXAttribute(node) {
        if (node.name?.name !== 'className' || !node.value) return;
        const combined = collectStrings(node.value).join(' ');
        checkOutlineFocus(node, combined);
      },
      CallExpression(node) {
        if (hasClassNameAncestor(node)) return;
        const calleeName = node.callee?.type === 'Identifier' ? node.callee.name : '';
        if (calleeName !== 'cn' && calleeName !== 'cva' && calleeName !== 'clsx') return;
        const combined = collectStrings(node).join(' ');
        checkOutlineFocus(node, combined);
      },
    };
  },
};

export const siteCopy = {
  meta: {
    schema: [],
    messages: {
      dash: 'No em or en dashes in site copy. Use a plain hyphen, comma, colon, or a new sentence.',
      emoji: 'Do not add decorative emoji in site copy or UI.',
    },
  },
  create(context) {
    function checkText(node, text) {
      if (DASH_RE.test(text)) context.report({ node, messageId: 'dash' });
      if (EMOJI_RE.test(text)) context.report({ node, messageId: 'emoji' });
    }

    return {
      JSXText(node) {
        checkText(node, node.value);
      },
      Literal(node) {
        if (typeof node.value !== 'string' || isModuleSpecifier(node)) return;
        checkText(node, node.value);
      },
      TemplateElement(node) {
        checkText(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};
