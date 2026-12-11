// ===== MealDB Recipe Finder =====

const API_BASE = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const FILTER_BASE = "https://www.themealdb.com/api/json/v1/1/filter.php?c=";

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const resultCountInput = document.getElementById("result-count");
const mealGrid = document.getElementById("meal-grid");
const statusEl = document.getElementById("status");
const showAllBtn = document.getElementById("show-all-btn");
const resultTitle = document.getElementById("result-title");
const heroBg = document.getElementById("hero-bg");
const featuredSection = document.getElementById("featured");
const featuredGrid = document.getElementById("featured-grid");

let allMeals = [];      // all meals returned by API
let visibleCount = 5;   // how many the user wants to see

// ----- helpers -----
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(html) {
  statusEl.classList.remove("d-none");
  statusEl.innerHTML = html;
}

function clearStatus() {
  statusEl.classList.add("d-none");
  statusEl.innerHTML = "";
}

function renderMeals(meals) {
  mealGrid.innerHTML = "";
  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.className = "col-sm-6 col-lg-4";
    card.innerHTML = `
      <article class="meal-card">
        <div class="meal-img-wrap">
          <img class="card-img-top" src="${escapeHtml(meal.strMealThumb)}"
               alt="${escapeHtml(meal.strMeal)}" loading="lazy">
        </div>
        <div class="card-body">
          <span class="meal-id">Meal ID: ${escapeHtml(meal.idMeal)}</span>
          <h3 class="meal-name">Meal Name: ${escapeHtml(meal.strMeal)}</h3>
          <div class="meal-tags">
            <span class="badge badge-category">Title: ${escapeHtml(meal.strCategory || meal.strMeal)}</span>
            <span class="badge badge-area">${escapeHtml(meal.strArea || "World")}</span>
          </div>
          <div class="instruction-label">Cooking Instruction</div>
          <div class="meal-instruction">${escapeHtml(meal.strInstructions || "No instructions available.")}</div>
        </div>
      </article>`;
    mealGrid.appendChild(card);
  });
}

function updateShowAllButton() {
  const remaining = allMeals.length - visibleCount;
  if (remaining > 0) {
    showAllBtn.classList.remove("d-none");
    showAllBtn.textContent = `SHOW ALL (${allMeals.length} meals)`;
  } else {
    showAllBtn.classList.add("d-none");
  }
}

// ----- featured dishes (pictures) + hero background -----
async function loadFeatured() {
  try {
    const res = await fetch(`${FILTER_BASE}Dessert`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.meals) return;

    // hero background photo from the first dish
    if (heroBg && data.meals[0]) {
      heroBg.style.backgroundImage = `url("${data.meals[0].strMealThumb}")`;
    }

    // gallery tiles
    if (featuredGrid) {
      featuredGrid.innerHTML = "";
      data.meals.slice(0, 6).forEach((meal, i) => {
        const col = document.createElement("div");
        col.className = "col-6 col-md-4 col-lg-2";
        col.innerHTML = `
          <button type="button" class="featured-tile" style="animation-delay:${i * 0.07}s"
                  data-name="${escapeHtml(meal.strMeal)}">
            <img src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" loading="lazy">
            <span class="tile-label">${escapeHtml(meal.strMeal)}</span>
          </button>`;
        featuredGrid.appendChild(col);
      });

      featuredGrid.querySelectorAll(".featured-tile").forEach((tile) => {
        tile.addEventListener("click", () => {
          searchInput.value = tile.dataset.name;
          searchForm.requestSubmit();
        });
      });
    }
  } catch (err) {
    // silent: featured gallery is decorative only
  }
}

// ----- search -----
async function searchMeals(term, count) {
  // 6. erase previous results + start from top
  mealGrid.innerHTML = "";
  showAllBtn.classList.add("d-none");
  resultTitle.classList.remove("d-none");
  resultTitle.textContent = `Searching for "${term}"...`;
  allMeals = [];
  if (featuredSection) featuredSection.classList.add("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });

  setStatus(`<div class="spinner-box"><div class="spinner-border" role="status"></div><p class="mt-3">Searching meals for "<strong>${escapeHtml(term)}</strong>"...</p></div>`);

  try {
    const url = `${API_BASE}${encodeURIComponent(term)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    clearStatus();

    if (!data.meals) {
      resultTitle.textContent = `Results for "${term}"`;
      resultTitle.classList.add("d-none");
      mealGrid.innerHTML = `
        <div class="status col-12">
          <span class="emoji">🔍</span>
          No meals found for "<strong>${escapeHtml(term)}</strong>". Try another word.
        </div>`;
      return;
    }

    allMeals = data.meals;
    visibleCount = Math.max(1, count);

    resultTitle.textContent = `Results for "${term}" — showing ${Math.min(visibleCount, allMeals.length)} of ${allMeals.length}`;

    // 4b. show only the requested number of meals
    renderMeals(allMeals.slice(0, visibleCount));
    updateShowAllButton();
  } catch (err) {
    resultTitle.classList.add("d-none");
    setStatus(`<span class="emoji">⚠️</span> Something went wrong: ${escapeHtml(err.message)}. Please try again.`);
  }
}

// ----- events -----
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const term = searchInput.value.trim();
  if (!term) return;
  const count = parseInt(resultCountInput.value, 10) || 5;
  searchMeals(term, count);
});

// 5. SHOW ALL -> display the rest of the meals
showAllBtn.addEventListener("click", () => {
  renderMeals(allMeals);
  visibleCount = allMeals.length;
  showAllBtn.classList.add("d-none");
  resultTitle.textContent = resultTitle.textContent.replace(/showing.*$/, `showing all ${allMeals.length}`);
  // scroll to the first card that is newly added
  mealGrid.scrollIntoView({ behavior: "smooth", block: "start" });
});

// initial load: hero photo + featured dishes
loadFeatured();
