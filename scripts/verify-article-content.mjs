import sanitizeHtml from "sanitize-html";

const options = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "mark", "h3", "h4", "ul", "ol", "li", "blockquote", "a", "img", "span"],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    span: ["style"],
    mark: ["style"],
  },
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(.*\)$/],
      "background-color": [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(.*\)$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["http", "https", "data"] },
};

const cases = [
  { html: "<p>Texto: ponto. • seta → ➜ ✓ ⚖ § ★ ※ ação, benefício, não.</p>", required: [".", "•", "→", "ação", "não"] },
  { html: "<ul><li>Item • um</li><li>Item → dois</li></ul>", required: ["Item", "•", "→"] },
  { html: "<ol><li>Primeiro passo.</li><li>Segundo passo: conclusão.</li></ol>", required: [".", "conclusão"] },
];

for (const { html, required } of cases) {
  const output = sanitizeHtml(html, options).trim();
  const text = output.replace(/<[^>]+>/g, "");
  if (required.some((value) => !text.includes(value))) {
    throw new Error(`Conteúdo perdeu caracteres após sanitização: ${output}`);
  }
}

console.log("OK: símbolos, pontuação, acentos e listas são preservados.");
