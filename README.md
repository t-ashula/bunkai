# Well-Known & Tech Stack Inspector (Chrome Extension)

A Chrome (MV3) extension that:

1. Fetches and displays domain resources like `robots.txt`, `security.txt`, `/.well-known/security.txt`, `llms.txt`, `/.well-known/llms.txt`, and discovers `sitemap.xml` (including from `robots.txt`).
2. Detects the visited page's **front-end frameworks** (React/Vue/Svelte/Angular + Next/Nuxt/Vite hints), **back-end frameworks** (Rails/Laravel heuristics), and **CMS** (WordPress/Shopify/Wix heuristics).
3. Extracts page metadata: **Open Graph**, **standard meta**, and **JSON‑LD**.
4. Presents everything in a popup when you click the extension button.

## Non-functional goals

- Caching of well-known resources via `chrome.storage.local` with TTL (default 24h) to reduce load.
- Manual cache clear from popup.
- Extensible detectors via small modules under `src/lib/detectors/`.
- Manifest V3 + minimal, modern build setup.

## Quick start

```bash
pnpm i
pnpm build
# or: npm i && npm run build
# Load dist/ as unpacked extension in chrome://extensions
```

## Development

```bash
pnpm dev # watch build
```

Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, choose the `dist/` directory.

## Architecture

- **content script** collects meta (OGP, meta[name], JSON‑LD) & page-level tech hints and sends a `CONTENT_SNAPSHOT` message.
- **background (service worker)** handles network fetching for well‑known resources, using a simple TTL cache in `chrome.storage.local`. It also supports manual cache clearing.
- **popup** requests well‑known resources for the active tab's origin, shows content‑script snapshot, and provides Refresh / Clear Cache controls.
- **options page** lets you configure cache TTL (minutes). You can wire it to `fetchWellKnown` by adding a quick read of `opt:ttlMinutes` where it sends the message.

### Extending detectors

Add new files under `src/lib/detectors/` and import them in `src/content.ts`. Prefer simple DOM/JS clues (attributes, global variables, script paths, generator meta). If you need headers, consider adding an optional background listener using `chrome.webRequest` (requires host permissions and possibly `webRequest` permission) and pass observations to the content script.

### Well-known discovery

See `src/lib/wellKnown.ts`. We check common locations, then parse `robots.txt` for additional `Sitemap:` lines. Responses are cached per absolute URL. Bodies are truncated in the popup to avoid huge renders.

## Permissions

- `activeTab`, `scripting`: to talk to the current tab.
- `storage`: cache and options.
- `host_permissions: <all_urls>` so we can fetch domain resources.

## Testing notes

- Try sites with known signals:
  - React/Next: `vercel.com`, many docs sites.
  - Vue/Nuxt: `nuxt.com`.
  - WordPress: any blog with `/wp-content/`.
  - Shopify: stores with `meta[name=shopify-digital-wallet]`.
  - robots/sitemap/security/llms: `openai.com`, `cloudflare.com`, etc.

## Roadmap

- Add `webRequest` observer for response headers (e.g., `x-powered-by`) behind a toggle.
- Add export/share (copy JSON) from popup.
- Add per-origin cache view & selective invalidation.
- Add more well-known files (e.g., `gpc.json`, `assetlinks.json`, `apple-app-site-association`).

## License

MIT
