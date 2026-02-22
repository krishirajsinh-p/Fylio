/* storage.js – Storage Management
   Abstraction for Chrome storage API with localStorage fallback
*/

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
        const obj = {};
        obj[key] = val;
        chrome.storage.local.set(obj);
      } else localStorage.setItem(key, JSON.stringify(val));
    } catch { }
  }
};
