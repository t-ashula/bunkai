export function detectCms(doc: Document, hints: string[]): string[] {
  const found: Set<string> = new Set();

  // WordPress signatures
  const wp = Array.from(doc.querySelectorAll("link[href], script[src]")).some(
    (el) =>
      /\/wp-(content|includes)\//.test(
        el.getAttribute("href") || el.getAttribute("src") || "",
      ),
  );
  if (wp) {
    found.add("WordPress");
    hints.push("/wp-content/ or /wp-includes/");
  }

  // Shopify
  if (doc.querySelector('meta[name="shopify-digital-wallet"]')) {
    found.add("Shopify");
    hints.push("meta shopify-digital-wallet");
  }

  // Wix
  if (
    Array.from(doc.scripts).some((s) => /wix\.com|wixstatic\.com/.test(s.src))
  ) {
    found.add("Wix");
    hints.push("wix scripts");
  }

  return Array.from(found);
}
