// Recursively strips HTML/script content from string fields in req.body to mitigate stored XSS.
import { FilterXSS } from 'xss';

const stripAll = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style']
});

// Fields listed here are allowed to keep a constrained set of rich-text HTML (e.g. article content)
const RICH_TEXT_FIELDS = new Set(['content']);

const richText = new FilterXSS({
  whiteList: {
    p: [], b: [], i: [], em: [], strong: [],
    a: ['href', 'target', 'rel'],
    ul: [], ol: [], li: [],
    h2: [], h3: [], blockquote: [], br: [],
    img: ['src', 'alt']
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style']
});

function clean(value) {
  if (typeof value === 'string') {
    return stripAll.process(value).trim();
  }
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)]));
  }
  return value;
}

export function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string' && RICH_TEXT_FIELDS.has(key)) {
        req.body[key] = richText.process(value);
      } else {
        req.body[key] = clean(value);
      }
    }
  }
  next();
}
