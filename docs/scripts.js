/* kidd0ias's public stuffs — release viewer
 * Reads GitHub Releases via the public API and lists assets with download links.
 */

const OWNER = "kidd0ias";
const REPO  = "kidd0ias-s-public-stuffs";

const API_URL = `https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=100`;

const statusEl   = document.getElementById("status");
const releasesEl = document.getElementById("releases");
const searchEl   = document.getElementById("search");
const refreshEl  = document.getElementById("refresh");

let allReleases = [];

/* ---------- helpers ---------- */

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

/* ---------- rendering ---------- */

function renderEmpty() {
  releasesEl.innerHTML = "";
  statusEl.innerHTML = `
    <div class="empty">
      <h2>Where's all of my files?</h2>
      <p class="mini">Did you steal them?</p>
    </div>
  `;
  statusEl.classList.add("visible");
}

function renderReleases(releases) {
  statusEl.classList.remove("visible");
  statusEl.innerHTML = "";
  releasesEl.innerHTML = "";

  if (!releases.length) {
    renderEmpty();
    return;
  }

  for (const rel of releases) {
    const card = document.createElement("article");
    card.className = "release";

    const totalSize = rel.assets.reduce((sum, a) => sum + (a.size || 0), 0);

    card.innerHTML = `
      <header class="release-head">
        <div>
          <h2>${escapeHtml(rel.name || rel.tag_name)}</h2>
          <p class="meta">
            <span class="tag">${escapeHtml(rel.tag_name)}</span>
            · ${formatDate(rel.published_at || rel.created_at)}
            · ${rel.assets.length} file${rel.assets.length === 1 ? "" : "s"}
            · ${formatBytes(totalSize)}
          </p>
        </div>
        <a class="btn" href="${rel.html_url}" target="_blank" rel="noopener">View on GitHub</a>
      </header>
      ${rel.body ? `<pre class="notes">${escapeHtml(rel.body)}</pre>` : ""}
      <ul class="assets"></ul>
    `;

    const ul = card.querySelector(".assets");
    for (const asset of rel.assets) {
      const li = document.createElement("li");
      li.innerHTML = `
        <a class="asset-name" href="${asset.browser_download_url}"
           target="_blank" rel="noopener">${escapeHtml(asset.name)}</a>
        <span class="asset-size">${formatBytes(asset.size)}</span>
      `;
      ul.appendChild(li);
    }

    releasesEl.appendChild(card);
  }
}

/* ---------- search ---------- */

function applyFilter() {
  const q = searchEl.value.trim().toLowerCase();
  const filtered = !q
    ? allReleases
    : allReleases.filter((rel) => {
        const hay = [
          rel.name, rel.tag_name, rel.body,
          ...rel.assets.map((a) => a.name),
        ].join(" ").toLowerCase();
        return hay.includes(q);
      });
  renderReleases(filtered);
}

/* ---------- data ---------- */

async function loadReleases() {
  statusEl.classList.add("visible");
  statusEl.textContent = "Loading releases…";
  releasesEl.innerHTML = "";

  try {
    const res = await fetch(API_URL, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (res.status === 404) {
      // Repo exists but has no releases yet, or it's private/wrong name.
      // Treat "no releases" as the normal empty state.
      allReleases = [];
      renderEmpty();
      return;
    }

    if (!res.ok) throw new Error(`GitHub API ${res.status}`);

    const data = await res.json();
    allReleases = Array.isArray(data) ? data : [];
    applyFilter();
  } catch (err) {
    console.error(err);
    statusEl.innerHTML = `
      <div class="empty">
        <h2>Where's all of my files?</h2>
        <p class="mini">Did you steal them?</p>
        <p class="error">Couldn't load releases: ${escapeHtml(err.message)}</p>
      </div>
    `;
  }
}

/* ---------- events ---------- */

searchEl.addEventListener("input", applyFilter);
refreshEl.addEventListener("click", loadReleases);

loadReleases();
