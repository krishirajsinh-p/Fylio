/* search.js – Search Functionality
   Real-time filtering of file items based on user input
*/

function initializeSearch(searchInput) {
  const term = searchInput.value.toLowerCase();
  const allItems = listWrap.querySelectorAll(".ff-item");

  allItems.forEach(item => {
    const name = item.querySelector(".ff-name")?.textContent.toLowerCase() || "";
    item.style.display = name.includes(term) ? "" : "none";
  });
}
