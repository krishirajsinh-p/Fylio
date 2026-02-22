/* ui-builder.js – UI Construction
   Functions to build and manage the UI components
*/

let prefs = {};
let searchInput = null;
let searchContainer = null;
let searchToggle = null;
let listWrap = null;
let sortField = null;
let sortDirBtn = null;

function updatePref(changes, callback) {
  Object.assign(prefs, changes);
  storage.set("ff_prefs", prefs);
  if (callback) callback();
}

function buildBreadcrumb(crumbs, headerMain) {
  const breadcrumb = document.createElement("nav");
  breadcrumb.className = "ff-breadcrumb";

  crumbs.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "ff-breadcrumb-item";
    btn.textContent = decodeURIComponent(c.name);
    btn.onclick = () => (location.href = c.href);
    breadcrumb.appendChild(btn);
  });

  headerMain.appendChild(breadcrumb);
}

function buildControls(header, headerMain) {
  const controls = document.createElement("div");
  controls.className = "ff-controls";

  // Search toggle button
  searchToggle = document.createElement("button");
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

  themeToggle.onclick = () => {
    const newTheme = prefs.theme === "dark" ? "light" : "dark";
    updatePref({ theme: newTheme });
    document.documentElement.setAttribute("data-theme", newTheme);
  };
  controls.appendChild(themeToggle);

  // Grouped sort controls
  const sortGroup = document.createElement("div");
  sortGroup.className = "ff-sort-group";

  sortField = document.createElement("select");
  sortField.className = "ff-sort-field";

  ["name", "type", "date"].forEach(f => {
    const opt = document.createElement("option");
    opt.value = f;
    opt.textContent = f[0].toUpperCase() + f.slice(1);
    sortField.appendChild(opt);
  });
  sortField.value = prefs.sortField;
  sortField.onchange = () => {
    updatePref({ sortField: sortField.value }, renderItems);
  };
  sortGroup.appendChild(sortField);

  sortDirBtn = document.createElement("button");
  sortDirBtn.className = "ff-sort-dir";
  sortDirBtn.title = "Toggle Sort Direction";

  updateSortDirIcon();

  sortDirBtn.onclick = () => {
    const newDir = prefs.sortDir === "asc" ? "desc" : "asc";
    updatePref({ sortDir: newDir }, () => {
      updateSortDirIcon();
      renderItems();
    });
  };
  sortGroup.appendChild(sortDirBtn);

  controls.appendChild(sortGroup);
  headerMain.appendChild(controls);
}

function updateSortDirIcon() {
  sortDirBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="${prefs.sortDir === "asc"
        ? "M12 4v16m0 0l6-6m-6 6l-6-6"
        : "M12 20V4m0 0l6 6m-6-6l-6 6"}"/>
    </svg>
  `;
}

function buildSearchContainer(header) {
  searchContainer = document.createElement("div");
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

  searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.placeholder = "Search files…";

  searchDiv.appendChild(searchIcon);
  searchDiv.appendChild(searchInput);
  searchWrapper.appendChild(searchDiv);
  searchContainer.appendChild(searchWrapper);
  header.appendChild(searchContainer);
}

function buildHeader(anchors) {
  const header = document.createElement("div");
  header.className = "ff-header";
  if (prefs.searchExpanded) header.classList.add("expanded");

  const headerMain = document.createElement("div");
  headerMain.className = "ff-header-main";

  const crumbs = buildBreadcrumbFromUrl(location.href);
  buildBreadcrumb(crumbs, headerMain);
  buildControls(header, headerMain);

  header.appendChild(headerMain);
  buildSearchContainer(header);

  return header;
}

function buildListContainer(root, anchors) {
  listWrap = document.createElement("div");
  listWrap.className = "ff-list";
  root.appendChild(listWrap);
}

function renderItems() {
  listWrap.innerHTML = "";

  const anchors = parseDirectoryLinks();
  const items = anchors.map(a => ({
    name: a.name,
    href: a.href,
    isDir: a.href.endsWith("/"),
    ext: extFromName(a.name)
  }));

  items.sort((A, B) => {
    if (A.isDir !== B.isDir) return A.isDir ? -1 : 1;
    const key = prefs.sortField;
    let vA = key === "type" ? A.ext : A.name;
    let vB = key === "type" ? B.ext : B.name;
    const cmp = vA.localeCompare(vB, undefined, { numeric: true });
    return prefs.sortDir === "asc" ? cmp : -cmp;
  });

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

async function initializeUI() {
  const anchors = parseDirectoryLinks();
  if (!anchors.length) return;

  prefs = await storage.get("ff_prefs", {
    theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    sortField: "name",
    sortDir: "asc",
    searchExpanded: false
  });

  const body = document.body;
  const orig = document.createElement("div");
  while (body.firstChild) orig.appendChild(body.firstChild);
  orig.className = "ff-original-content";
  orig.style.display = "none";
  body.appendChild(orig);

  const root = document.createElement("div");
  root.className = "ff-root";
  document.documentElement.setAttribute("data-theme", prefs.theme);
  body.prepend(root);

  const header = buildHeader(anchors);
  root.appendChild(header);

  buildListContainer(root, anchors);

  searchInput.addEventListener("input", function() {
    initializeSearch(searchInput);
  });

  renderItems();
}
