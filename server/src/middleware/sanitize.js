// Recursively strips HTML/script content from string fields in req.body to mitigate stored XSS.
import sanitizeHtml from 'sanitize-html';

function clean(value) {
  if (typeof value === 'string') {
    return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }).trim();
  }
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)]));
  }
  return value;
}

// Fields listed here are allowed to keep a constrained set of rich-text HTML (e.g. article content)
const RICH_TEXT_FIELDS = new Set(['content']);

export function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string' && RICH_TEXT_FIELDS.has(key)) {
        req.body[key] = sanitizeHtml(value, {
          allowedTags: ['p', 'b', 'i', 'em', 'strong', 'a', 'ul', 'ol', 'li', 'h2', 'h3', 'blockquote', 'br', 'img'],
          allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'] }
        });
      } else {
        req.body[key] = clean(value);
      }
    }
  }
  next();
}
