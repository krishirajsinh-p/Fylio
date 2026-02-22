/* finder.js – Ultra-compact Header with Retractable Search
   ✨ Features:
   - Single-row compact header design
   - Arrow-shaped breadcrumb navigation
   - Retractable search bar
   - Beautiful toggle switch for theme
   - Grouped sort controls
   - Smooth animations
*/

// === Storage Helper ===
const storage = {
  async get(key, fallback) {
    try {
      const data = await new Promise((resolve) => {
        if (chrome?.storage?.local) {
          chrome.storage.local.get([key], (r) => resolve(r[key]));
        } else resolve(JSON.parse(localStorage.getItem(key)));
      });
      return data ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      if (chrome?.storage?.local) {
        const obj = {}; obj[key] = val; chrome.storage.local.set(obj);
      } else localStorage.setItem(key, JSON.stringify(val));
    } catch { }
  }
};

// === Helper Functions ===

function parseDirectoryLinks() {
  const anchors = Array.from(document.querySelectorAll("a")).filter(a => {
    const t = (a.textContent || "").trim();
    return (
      a.href &&
      t &&
      !["..", "Parent Directory"].includes(t) &&
      !t.toLowerCase().includes("parent directory")
    );
  });
  return anchors.map(a => ({
    name: (a.textContent || a.href).trim(),
    href: a.href
  }));
}

function extFromName(name) {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx + 1).toLowerCase();
}

function classifyClassForExt(ext, isDir = false) {
  if (isDir) return "ff-ext-folder";
  const map = {
    pdf: "ff-ext-pdf",

    png: "ff-ext-img",
    jpg: "ff-ext-img",
    jpeg: "ff-ext-img",
    gif: "ff-ext-img",
    svg: "ff-ext-img",
    webp: "ff-ext-img",
    bmp: "ff-ext-img",
    ico: "ff-ext-img",

    zip: "ff-ext-zip",
    tar: "ff-ext-zip",
    gz: "ff-ext-zip",
    rar: "ff-ext-zip",
    "7z": "ff-ext-zip",
    bz2: "ff-ext-zip",

    md: "ff-ext-md",
    markdown: "ff-ext-md",

    html: "ff-ext-html",
    htm: "ff-ext-html",

    txt: "ff-ext-txt",
    log: "ff-ext-txt"
  };
  return map[ext] || "ff-ext-file";
}

// Generate folder or file icon SVG
function createIconSVG(isFolder) {
  return isFolder
    ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a1 1 0 0 0-1 1v2h18V6a2 2 0 0 0-2-2h-9zM3 9v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9H3z"/></svg>`
    : `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>`;
}

// Build breadcrumb navigation from current file URL
function buildBreadcrumbFromUrl(url) {
  const u = new URL(url);
  const parts = u.pathname.split("/").filter(Boolean);
  const crumbs = [];
  let path = "file://";

  parts.forEach((p) => {
    path += "/" + p;
    crumbs.push({ name: p, href: path + "/" });
  });

  return crumbs;
}

// Helper: Update preference and trigger UI refresh
function updatePref(changes, callback) {
  Object.assign(prefs, changes);
  storage.set("ff_prefs", prefs);
  if (callback) callback();
}

// === Main Application ===

async function runFinder() {
  const anchors = parseDirectoryLinks();
  if (!anchors.length) return;

  // Load preferences
  const prefs = await storage.get("ff_prefs", {
    theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    sortField: "name",
    sortDir: "asc",
    searchExpanded: false
  });

  // Hide original listing
  const body = document.body;
  const orig = document.createElement("div");
  while (body.firstChild) orig.appendChild(body.firstChild);
  orig.className = "ff-original-content";
  orig.style.display = "none";
  body.appendChild(orig);

  // Create root
  const root = document.createElement("div");
  root.className = "ff-root";
  document.documentElement.setAttribute("data-theme", prefs.theme);
  body.prepend(root);

  // === Build Compact Header ===
  const header = document.createElement("div");
  header.className = "ff-header";
  if (prefs.searchExpanded) header.classList.add("expanded");

  const headerMain = document.createElement("div");
  headerMain.className = "ff-header-main";

  // --- Arrow-shaped Breadcrumbs ---
  const breadcrumb = document.createElement("nav");
  breadcrumb.className = "ff-breadcrumb";

  const crumbs = buildBreadcrumbFromUrl(location.href);
  crumbs.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "ff-breadcrumb-item";
    btn.textContent = decodeURIComponent(c.name);
    btn.onclick = () => (location.href = c.href);
    breadcrumb.appendChild(btn);
  });

  // --- Controls ---
  const controls = document.createElement("div");
  controls.className = "ff-controls";

  // Search toggle button
  const searchToggle = document.createElement("button");
  searchToggle.className = "ff-search-toggle";
  if (prefs.searchExpanded) searchToggle.classList.add("active");
  searchToggle.title = "Toggle Search";
  searchToggle.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2">
      <circle cx="11" cy="11" r="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M21 21l-4.35-4.35" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  searchToggle.onclick = () => {
    prefs.searchExpanded = !prefs.searchExpanded;
    updatePref({ searchExpanded: prefs.searchExpanded });

    header.classList.toggle("expanded");
    searchToggle.classList.toggle("active");
    searchContainer.classList.toggle("expanded");

    if (prefs.searchExpanded) {
      setTimeout(() => searchInput.focus(), 300);
    }
  };
  controls.appendChild(searchToggle);

  // Theme toggle switch
  const themeToggle = document.createElement("button");
  themeToggle.className = "ff-theme-toggle";
  themeToggle.title = "Toggle Theme";

  const slider = document.createElement("div");
  slider.className = "ff-theme-toggle-slider";
  slider.innerHTML = `
    <svg class="ff-theme-toggle-icon ff-theme-icon-sun" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="5"/>
      <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42m12.72-12.72l1.42-1.42"/>
    </svg>
    <svg class="ff-theme-toggle-icon ff-theme-icon-moon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  `;
  themeToggle.appendChild(slider);

  // Toggle between light and dark theme
  themeToggle.onclick = () => {
    const newTheme = prefs.theme === "dark" ? "light" : "dark";
    updatePref({ theme: newTheme });
    document.documentElement.setAttribute("data-theme", newTheme);
  };
  controls.appendChild(themeToggle);

  // Grouped sort controls
  const sortGroup = document.createElement("div");
  sortGroup.className = "ff-sort-group";

  // Sort field dropdown
  const sortField = document.createElement("select");
  sortField.className = "ff-sort-field";

  ["name", "type", "date"].forEach(f => {
    const opt = document.createElement("option");
    opt.value = f;
    opt.textContent = f[0].toUpperCase() + f.slice(1);
    sortField.appendChild(opt);
  });
  sortField.value = prefs.sortField;
  // Update sort field and re-render list
  sortField.onchange = () => {
    updatePref({ sortField: sortField.value }, renderItems);
  };
  sortGroup.appendChild(sortField);

  // Sort direction button
  const sortDirBtn = document.createElement("button");
  sortDirBtn.className = "ff-sort-dir";
  sortDirBtn.title = "Toggle Sort Direction";

  function updateSortDirIcon() {
    sortDirBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="${prefs.sortDir === "asc"
        ? "M12 4v16m0 0l6-6m-6 6l-6-6"
        : "M12 20V4m0 0l6 6m-6-6l-6 6"}"/>
      </svg>
    `;
  }

  updateSortDirIcon();

  // Toggle sort direction and update UI
  sortDirBtn.onclick = () => {
    const newDir = prefs.sortDir === "asc" ? "desc" : "asc";
    updatePref({ sortDir: newDir }, () => {
      updateSortDirIcon();
      renderItems();
    });
  };
  sortGroup.appendChild(sortDirBtn);

  controls.appendChild(sortGroup);

  // Assemble header main row
  headerMain.appendChild(breadcrumb);
  headerMain.appendChild(controls);
  header.appendChild(headerMain);

  // --- Retractable Search Container ---
  const searchContainer = document.createElement("div");
  searchContainer.className = "ff-search-container";
  if (prefs.searchExpanded) searchContainer.classList.add("expanded");

  const searchWrapper = document.createElement("div");
  searchWrapper.className = "ff-search-wrapper";

  const searchDiv = document.createElement("div");
  searchDiv.className = "ff-search";

  const searchIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  searchIcon.setAttribute("class", "ff-search-icon");
  searchIcon.setAttribute("fill", "none");
  searchIcon.setAttribute("viewBox", "0 0 24 24");
  searchIcon.setAttribute("stroke", "currentColor");
  searchIcon.innerHTML = `
    <circle cx="11" cy="11" r="8" stroke-width="2"/>
    <path d="M21 21l-4.35-4.35" stroke-width="2" stroke-linecap="round"/>
  `;

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.placeholder = "Search files…";

  searchDiv.appendChild(searchIcon);
  searchDiv.appendChild(searchInput);
  searchWrapper.appendChild(searchDiv);
  searchContainer.appendChild(searchWrapper);
  header.appendChild(searchContainer);

  root.appendChild(header);

  // === File List Container ===
  const listWrap = document.createElement("div");
  listWrap.className = "ff-list";
  root.appendChild(listWrap);

  // === Render File Items ===
  // Creates list of files/folders with sorting applied
  function renderItems() {
    listWrap.innerHTML = "";

    // Map anchors to item objects with metadata
    const items = anchors.map(a => ({
      name: a.name,
      href: a.href,
      isDir: a.href.endsWith("/"),
      ext: extFromName(a.name)
    }));

    // Sort by preference: folders first, then by field (name/type) and direction (asc/desc)
    items.sort((A, B) => {
      if (A.isDir !== B.isDir) return A.isDir ? -1 : 1;
      const key = prefs.sortField;
      let vA = key === "type" ? A.ext : A.name;
      let vB = key === "type" ? B.ext : B.name;
      const cmp = vA.localeCompare(vB, undefined, { numeric: true });
      return prefs.sortDir === "asc" ? cmp : -cmp;
    });

    // Build DOM for each item
    for (const it of items) {
      const el = document.createElement("div");
      el.className = `ff-item ${classifyClassForExt(it.ext, it.isDir)}`;
      el.innerHTML = `
        <div class="ff-icon">${createIconSVG(it.isDir)}</div>
        <div class="ff-meta">
          <a href="${it.href}" class="ff-name">${it.name}</a>
          <div class="ff-sub">${it.isDir ? "Folder" : (it.ext.toUpperCase() || "FILE")}</div>
        </div>
      `;
      listWrap.appendChild(el);
    }
  }

  // === Search Filter ===
  // Real-time filtering of items by user input
  searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    const allItems = listWrap.querySelectorAll(".ff-item");

    // Show/hide items based on matching filename
    allItems.forEach(item => {
      const name = item.querySelector(".ff-name")?.textContent.toLowerCase() || "";
      item.style.display = name.includes(term) ? "" : "none";
    });
  });

  // Initial render
  renderItems();
}

// === Safe Execution ===
try {
  if (location.protocol === "file:" && document.querySelector("a")) {
    runFinder();
  }
} catch (e) {
  console.error("File Finder error:", e);
}
