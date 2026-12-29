/* kidd0ias's public stuffs — GitHub-style release viewer */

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

const TAG_ICON = `
  <svg class="octicon" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/>
  </svg>
`;

const PACKAGE_ICON = `
  <svg class="octicon" viewBox="0 0 16 16" aria-hidden="true">
    <path d="m8.878.392 5.25 3.045c.54.314.872.89.872 1.514v6.098a1.75 1.75 0 0 1-.872 1.514l-5.25 3.045a1.75 1.75 0 0 1-1.756 0l-5.25-3.045A1.75 1.75 0 0 1 1 11.049V4.951c0-.624.332-1.201.872-1.514L7.122.392a1.75 1.75 0 0 1 1.756 0ZM7.875 1.69l-4.63 2.685L8 7.133l4.755-2.758-4.63-2.685a.248.248 0 0 0-.25 0ZM2.5 5.677v5.372c0 .09.047.171.125.216l4.625 2.683V8.432Zm6.25 8.271 4.625-2.683a.25.25 0 0 0 .125-.216V5.677L8.75 8.432Z"/>
  </svg>
`;

/* ---------- rendering ---------- */

function renderEmpty(errorMsg) {
  releasesEl.innerHTML = "";
  statusEl.classList.remove("visible");
  releasesEl.innerHTML = `
    <div class="empty-box">
      <div class="empty-icon">${PACKAGE_ICON}</div>
      <h2>Where's all of my files?</h2>
      <p class="mini">Did you steal them?</p>
      ${errorMsg ? `<p class="error">Couldn't load releases: ${escapeHtml(errorMsg)}</p>` : ""}
    </div>
  `;
}

function renderReleases(releases) {
  statusEl.classList.remove("visible");
  releasesEl.innerHTML = "";

  if (!releases.length) {
    renderEmpty();
    return;
  }

  releases.forEach((rel, index) => {
    const card = document.createElement("article");
    card.className = "release-card";

    const totalSize = rel.assets.reduce((sum, a) => sum + (a.size || 0), 0);
    const isLatest = index === 0;

    const assetsHtml = rel.assets.length
      ? rel.assets.map((asset) => `
          <li class="asset-row">
            <div class="asset-left">
              ${PACKAGE_ICON}
              <a class="asset-name" href="${asset.browser_download_url}"
                 target="_blank" rel="noopener">${escapeHtml(asset.name)}</a>
            </div>
            <span class="asset-size">${formatBytes(asset.size)}</span>
          </li>
        `).join("")
      : `<li class="asset-row empty-assets">No assets attached.</li>`;

    card.innerHTML = `
      <div class="release-header">
        <div class="release-title-block">
          <div class="release-title-row">
            ${TAG_ICON}
            <h2 class="release-title">${escapeHtml(rel.name || rel.tag_name)}</h2>
            ${isLatest ? `<span class="badge-latest">Latest</span>` : ""}
          </div>
          <div class="release-meta">
            <span class="tag-pill">${escapeHtml(rel.tag_name)}</span>
            <span>·</span>
            <span>${formatDate(rel.published_at || rel.created_at)}</span>
            <span>·</span>
            <span>${rel.assets.length} file${rel.assets.length === 1 ? "" : "s"}</span>
            <span>·</span>
            <span>${formatBytes(totalSize)}</span>
          </div>
        </div>

        <a class="btn" href="${rel.html_url}" target="_blank" rel="noopener">
          View on GitHub
        </a>
      </div>

      ${rel.body ? `<div class="release-body"><pre class="release-notes">${escapeHtml(rel.body.trim())}</pre></div>` : ""}

      <div class="assets-section">
        <div class="assets-header">
          <span>Assets</span>
          <span class="counter">${rel.assets.length}</span>
        </div>
        <ul class="assets-list">
          ${assetsHtml}
        </ul>
      </div>
    `;

    releasesEl.appendChild(card);
  });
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
      allReleases = [];
      renderEmpty();
      return;
    }

    if (res.status === 403) {
      renderEmpty("GitHub API 403 (rate limit reached — try again later)");
      return;
    }

    if (!res.ok) throw new Error(`GitHub API ${res.status}`);

    const data = await res.json();
    allReleases = Array.isArray(data) ? data : [];
    applyFilter();
  } catch (err) {
    console.error(err);
    renderEmpty(err.message);
  }
}

/* ---------- events ---------- */

searchEl.addEventListener("input", applyFilter);
refreshEl.addEventListener("click", loadReleases);

loadReleases();
