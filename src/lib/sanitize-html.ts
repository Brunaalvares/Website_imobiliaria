import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "h1",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "span",
  "div",
  "mark",
  "sup",
  "sub",
];

const ALLOWED_ATTR: Record<string, string[]> = {
  a: ["href", "name", "target", "rel", "title", "class"],
  img: ["src", "alt", "title", "width", "height", "class"],
  "*": [
    "class",
    "style",
    "colspan",
    "rowspan",
    "data-checked",
    "data-type",
  ],
};

/** Converte hrefs sem protocolo (ex.: caixanoticias.caixa.gov.br) em https://... */
function normalizeHref(href: string | undefined) {
  if (!href) return href;
  const value = href.trim();
  if (!value) return value;
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(value)) return value;
  if (/^[a-z0-9.-]+\.[a-z]{2,}([/:?]|$)/i.test(value)) {
    return `https://${value}`;
  }
  return value;
}

export function sanitizeBlogHtml(html: string) {
  return sanitizeHtml(html || "", {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTR,
    allowedSchemes: ["http", "https", "mailto", "tel", "data"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          href: normalizeHref(attribs.href) || attribs.href,
          rel: "noopener noreferrer",
          target: attribs.target || "_blank",
        },
      }),
    },
  });
}

export function plainTextFromHtml(html: string) {
  return sanitizeBlogHtml(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
