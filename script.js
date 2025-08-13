// Configuration
const TARGET_URL = "https://krebsonsecurity.com/";
// Public CORS proxies suitable for static GitHub Pages demos.
// You can swap order if one is flaky.
const PROXIES = [
  (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u) => `https://r.jina.ai/http://r.jina.ai/http://r.jina.ai/http://r.jina.ai/http://r.jina.ai/${encodeURIComponent(u)}`, // naive fallback (HTML scraper-as-a-service); may be rate limited
  (u) => `https://cors.isomorphic-git.org/${u}`
];

const statusEl = document.getElementById("status");
const feedEl = document.getElementById("feed");
const refreshBtn = document.getElementById("refreshBtn");

function setStatus(msg, isError = false) {
  statusEl.innerHTML = "";
  const span = document.createElement("span");
  span.textContent = msg;
  statusEl.appendChild(span);
  if (isError) {
    span.style.color = "#ff7b7b";
  }
}

function sanitize(text) {
  return (text || "").replace(/\s+/g, " ").trim();
}

function parseFrontPage(htmlText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, "text/html");

  // WordPress-like structure guesses
  const nodes = doc.querySelectorAll("article");
  const items = [];
  nodes.forEach((node) => {
    const titleLink =
      node.querySelector("h2.entry-title a") ||
      node.querySelector("h2 a") ||
      node.querySelector("a");

    if (!titleLink) return;

    const href = titleLink.getAttribute("href");
    const title = sanitize(titleLink.textContent);

    const timeEl = node.querySelector("time");
    const dateText = timeEl ? sanitize(timeEl.getAttribute("datetime") || timeEl.textContent) : "";

    // Try to capture a sensible excerpt (first paragraph in content block)
    const excerptEl =
      node.querySelector(".entry-summary p") ||
      node.querySelector(".entry-content p") ||
      node.querySelector("p");
    const excerpt = excerptEl ? sanitize(excerptEl.textContent) : "";

    items.push({ title, href, dateText, excerpt });
  });
  return items;
}

async function fetchWithProxies(url) {
  let lastError = null;
  for (const prox of PROXIES) {
    try {
      const proxUrl = prox(url);
      const res = await fetch(proxUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (!text || text.length < 500) throw new Error("Empty/short response");
      return text;
    } catch (err) {
      lastError = err;
      // try next proxy
    }
  }
  throw lastError || new Error("All proxies failed");
}

function render(items) {
  feedEl.innerHTML = "";
  if (!items.length) {
    setStatus("No articles found. Site structure may have changed.", true);
    return;
  }
  setStatus(`Loaded ${items.length} articles`);
  items.slice(0, 12).forEach(({ title, href, dateText, excerpt }) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h2><a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a></h2>
      <div class="meta">
        ${dateText ? `<span class="tag">🗓 ${dateText}</span>` : ""}
        <span class="tag">🔗 External</span>
      </div>
      ${excerpt ? `<p class="excerpt">${excerpt}</p>` : ""}
    `;
    feedEl.appendChild(card);
  });
}

async function loadFeed() {
  setStatus("Establishing secure relay…");
  try {
    const html = await fetchWithProxies(TARGET_URL);
    const items = parseFrontPage(html);
    render(items);
  } catch (err) {
    console.error(err);
    setStatus("Failed to fetch front page (CORS/network). Try Open Source Site ↗", true);
  }
}

refreshBtn.addEventListener("click", loadFeed);
window.addEventListener("load", loadFeed);
