/* init.js – Application Entry Point
   Initializes the extension when run on file:// pages
*/

async function runFinder() {
  try {
    await initializeUI();
  } catch (e) {
    console.error("File Finder error:", e);
  }
}

// Safe execution
if (location.protocol === "file:" && document.querySelector("a")) {
  runFinder();
}
