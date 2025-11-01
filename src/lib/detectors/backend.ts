export function detectBackend(doc: Document, hints: string[]): string[] {
  const found: Set<string> = new Set();
  const gen =
    doc
      .querySelector('meta[name="generator"]')
      ?.getAttribute("content")
      ?.toLowerCase() || "";
  if (gen.includes("wordpress")) {
    found.add("WordPress");
    hints.push(`meta generator: ${gen}`);
  }
  if (gen.includes("drupal")) {
    found.add("Drupal");
    hints.push(`meta generator: ${gen}`);
  }

  // Heuristic via cookies
  const cookies = document.cookie.toLowerCase();
  if (cookies.includes("x_middleware_prefetch")) {
    found.add("Next.js");
    hints.push("cookie: x_middleware_prefetch");
  }
  if (cookies.includes("laravel_session")) {
    found.add("Laravel");
    hints.push("cookie: laravel_session");
  }
  if (cookies.includes("rails") || cookies.includes("_session_id")) {
    found.add("Ruby on Rails? (heuristic)");
    hints.push("cookie includes rails/_session_id");
  }

  // Headers are not directly available here. Consider server-side header detector via background/webRequest in future.
  return Array.from(found);
}
