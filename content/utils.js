/* utils.js – Helper Functions
   Parsing, classification, and icon generation utilities
*/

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

function createIconSVG(isFolder) {
  return isFolder
    ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a1 1 0 0 0-1 1v2h18V6a2 2 0 0 0-2-2h-9zM3 9v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9H3z"/></svg>`
    : `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>`;
}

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
