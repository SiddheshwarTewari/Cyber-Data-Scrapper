# Neon Krebs Feed (GitHub Pages)

A cyberpunk‑styled static site that fetches and displays the **front page** posts from [KrebsOnSecurity](https://krebsonsecurity.com/) in real time. No server, no database, no CSV — all parsing happens in the browser.

## Quick start
1. Create a new public GitHub repo and add these files (`index.html`, `style.css`, `script.js`, `README.md`).
2. Commit and push to `main`.
3. In your repo: Settings → Pages → Build and deployment → Source: `main` / root.
4. Wait ~1 minute. Your site will be live at `https://<username>.github.io/<repo>/`.

## How it works
- The browser fetches the Krebs front page HTML via a public CORS relay, then parses titles, dates, and excerpts and renders them in a neon UI.
- If one relay fails, it tries a couple of fallbacks automatically.
- Nothing is stored or tracked; it’s a live view only.

## Notes
- If all relays fail (rate limiting, downtime), the “Open Source Site ↗” button is provided as a fallback.
- The page uses only static assets, so it’s ideal for GitHub Pages.
- For higher reliability, you can swap in your own CORS proxy (e.g., a small Cloudflare Worker) and replace the `PROXIES` array in `script.js`.

