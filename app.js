// =========================================================
//  Forkful — Recipe Finder
//  Powered by TheMealDB public API (no key required)
// =========================================================

const API = "https://www.themealdb.com/api/json/v1/1/";

// DOM
const searchForm   = document.getElementById("search-form");
const searchInput  = document.getElementById("search-input");
const resultCount  = document.getElementById("result-count");
const mealGrid     = document.getElementById("meal-grid");
const statusEl     = document.getElementById("status");
const showAllBtn   = document.getElementById("show-all-btn");
const resultHead   = document.getElementById("result-head");
const resultTitle  = document.getElementById("result-title");
const heroEl       = document.querySelector(".hero");
const heroBg       = document.getElementById("hero-bg");
const categoryGrid = document.getElementById("category-grid");
const featuredGrid = document.getElementById("featured-grid");
const featuredSec  = document.getElementById("featured");
const toTopBtn     = document.getElementById("to-top");

// state
let allMeals = [];
let visibleCount = 5;

// =========================================================
//  Helpers
// =========================================================
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setStatus(html) {
  statusEl.classList.remove("d-none");
  statusEl.innerHTML = html;
}
function clearStatus() {
  statusEl.classList.add("d-none");
  statusEl.innerHTML = "";
}

function scrollToResults() {
  document.getElementById("results").scrollIntoView({ behavior: "smooth", block: "start" });
}

// =========================================================
//  Search results -> full recipe cards
// =========================================================
function renderMeals(meals) {
  mealGrid.innerHTML = meals.map((meal, i) => `
    <article class="meal-card" style="animation-delay:${Math.min(i, 6) * 0.06}s">
      <div class="meal-media">
        <span class="id-chip">ID ${escapeHtml(meal.idMeal)}</span>
        <span class="open-chip">View recipe</span>
        <img src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" loading="lazy">
      </div>
      <div class="meal-body">
        <h3 class="meal-name">${escapeHtml(meal.strMeal)}</h3>
        <div class="meal-tags">
          <span class="tag-pill tag-category">${escapeHtml(meal.strCategory || "Meal")}</span>
          <span class="tag-pill tag-area">${escapeHtml(meal.strArea || "World")}</span>
        </div>
        <div class="instruction-label">Cooking instruction</div>
        <div class="meal-instruction">${escapeHtml(meal.strInstructions || "No instructions available.")}</div>
        <button class="meal-open-btn" type="button" data-id="${escapeHtml(meal.idMeal)}">
          View full recipe <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  `).join("");
}

function renderCategoryResults(meals, category) {
  mealGrid.innerHTML = meals.map((meal, i) => `
    <button type="button" class="cat-result-card" data-id="${escapeHtml(meal.idMeal)}"
            style="animation-delay:${Math.min(i, 8) * 0.05}s"
            aria-label="Open ${escapeHtml(meal.strMeal)} recipe">
      <span class="cat-result-id">ID ${escapeHtml(meal.idMeal)}</span>
      <img src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" loading="lazy">
      <span class="cat-result-label">${escapeHtml(meal.strMeal)}</span>
    </button>
  `).join("");
}

function updateShowAllButton() {
  const remaining = allMeals.length - visibleCount;
  if (remaining > 0) {
    showAllBtn.classList.remove("d-none");
    showAllBtn.querySelector("span").textContent = `Show all ${allMeals.length} meals`;
  } else {
    showAllBtn.classList.add("d-none");
  }
}

// =========================================================
//  Search
// =========================================================
async function searchMeals(term, count) {
  // clear previous results and reset to the top of the list
  mealGrid.innerHTML = "";
  showAllBtn.classList.add("d-none");
  allMeals = [];
  visibleCount = Math.max(1, count);
  if (featuredSec) featuredSec.classList.add("d-none");

  resultHead.classList.remove("d-none");
  resultTitle.textContent = `Searching "${term}"…`;
  scrollToResults();

  setStatus(`<div class="spinner-ring"></div><p class="mb-0">Searching meals for <strong>${escapeHtml(term)}</strong>…</p>`);

  try {
    const res = await fetch(`${API}search.php?s=${encodeURIComponent(term)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    clearStatus();

    if (!data.meals || data.meals.length === 0) {
      resultTitle.textContent = `No results for "${term}"`;
      mealGrid.innerHTML = `
        <div class="empty-state">
          <span class="empty-emoji">🔍</span>
          <p>No meals found for <strong>${escapeHtml(term)}</strong>. Try a different word.</p>
        </div>`;
      return;
    }

    allMeals = data.meals;
    resultTitle.textContent = `Results for "${term}" · ${Math.min(visibleCount, allMeals.length)} of ${allMeals.length}`;
    renderMeals(allMeals.slice(0, visibleCount));
    updateShowAllButton();
  } catch (err) {
    resultHead.classList.add("d-none");
    setStatus(`<p class="mb-0">⚠️ Something went wrong: ${escapeHtml(err.message)}. Please try again.</p>`);
  }
}

// =========================================================
//  Category results
// =========================================================
async function loadCategory(category) {
  mealGrid.innerHTML = "";
  showAllBtn.classList.add("d-none");
  allMeals = [];
  if (featuredSec) featuredSec.classList.add("d-none");

  resultHead.classList.remove("d-none");
  resultTitle.textContent = `Category: ${category}`;
  scrollToResults();
  setStatus(`<div class="spinner-ring"></div><p class="mb-0">Loading <strong>${escapeHtml(category)}</strong> dishes…</p>`);

  try {
    const res = await fetch(`${API}filter.php?c=${encodeURIComponent(category)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    clearStatus();

    if (!data.meals || data.meals.length === 0) {
      mealGrid.innerHTML = `
        <div class="empty-state">
          <span class="empty-emoji">🍽️</span>
          <p>No dishes found in <strong>${escapeHtml(category)}</strong>.</p>
        </div>`;
      return;
    }

    resultTitle.textContent = `${category} · ${data.meals.length} dishes`;
    renderCategoryResults(data.meals, category);
  } catch (err) {
    resultHead.classList.add("d-none");
    setStatus(`<p class="mb-0">⚠️ Could not load category: ${escapeHtml(err.message)}.</p>`);
  }
}

// =========================================================
//  Categories grid
// =========================================================
async function loadCategories() {
  try {
    const res = await fetch(`${API}categories.php`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const cats = (data.categories || []).slice(0, 8);
    if (!cats.length) return;

    categoryGrid.innerHTML = cats.map((cat, i) => `
      <button type="button" class="category-card" data-cat="${escapeHtml(cat.strCategory)}"
              style="animation-delay:${i * 0.06}s" aria-label="Browse ${escapeHtml(cat.strCategory)}">
        <span class="cat-count">Browse →</span>
        <img src="${escapeHtml(cat.strCategoryThumb)}" alt="${escapeHtml(cat.strCategory)}" loading="lazy">
        <span class="cat-name">${escapeHtml(cat.strCategory)}</span>
      </button>
    `).join("");

    categoryGrid.querySelectorAll(".category-card").forEach((card) => {
      card.addEventListener("click", () => loadCategory(card.dataset.cat));
    });
  } catch (err) {
    // decorative section — ignore failures
  }
}

// =========================================================
//  Featured bento + hero background
// =========================================================
async function loadFeatured() {
  const categories = ["Seafood", "Beef", "Chicken", "Dessert", "Pasta", "Vegetarian"];
  try {
    const responses = await Promise.all(
      categories.map((c) => fetch(`${API}filter.php?c=${encodeURIComponent(c)}`).then((r) => r.ok ? r.json() : null).catch(() => null))
    );

    let pool = [];
    responses.forEach((data) => { if (data && data.meals) pool = pool.concat(data.meals); });
    if (!pool.length) return;

    const picks = shuffle(pool).slice(0, 10);

    // hero background photo
    if (heroBg && picks[0]) {
      heroBg.style.backgroundImage = `url("${picks[0].strMealThumb}")`;
      heroEl.classList.add("loaded");
    }

    // bento gallery
    featuredGrid.innerHTML = picks.map((meal, i) => {
      let cls = "";
      if (i === 0) cls = "big";
      else if (i === 4) cls = "wide";
      return `
        <button type="button" class="bento-tile ${cls}" data-id="${escapeHtml(meal.idMeal)}"
                style="animation-delay:${i * 0.05}s" aria-label="Open ${escapeHtml(meal.strMeal)} recipe">
          <span class="bento-tag">Recipe</span>
          <img src="${escapeHtml(meal.strMealThumb)}" alt="${escapeHtml(meal.strMeal)}" loading="lazy">
          <span class="bento-label">${escapeHtml(meal.strMeal)}</span>
        </button>`;
    }).join("");

    featuredGrid.querySelectorAll(".bento-tile").forEach((tile) => {
      tile.addEventListener("click", () => openRecipe(tile.dataset.id));
    });
  } catch (err) {
    // decorative — ignore
  }
}

// =========================================================
//  Recipe modal
// =========================================================
function buildIngredientList(meal) {
  const items = [];
  for (let i = 1; i <= 20; i++) {
    const ing = (meal[`strIngredient${i}`] || "").trim();
    const measure = (meal[`strMeasure${i}`] || "").trim();
    if (ing) {
      items.push(`<li>${measure ? `<b>${escapeHtml(measure)}</b> ` : ""}${escapeHtml(ing)}</li>`);
    }
  }
  return items.length ? items.join("") : "<li>No ingredients listed.</li>";
}

function buildLinks(meal) {
  const links = [];
  if (meal.strYoutube) links.push(`<a href="${escapeHtml(meal.strYoutube)}" target="_blank" rel="noopener">▶ Watch video</a>`);
  if (meal.strSource) links.push(`<a href="${escapeHtml(meal.strSource)}" target="_blank" rel="noopener">View source</a>`);
  return links.join("");
}

async function openRecipe(id) {
  const modalEl = document.getElementById("recipe-modal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

  // reset + show with a loading placeholder
  document.getElementById("modal-img").src = "";
  document.getElementById("modal-img").alt = "Loading recipe";
  document.getElementById("modal-id").textContent = `Meal ID ${id}`;
  document.getElementById("modal-name").textContent = "Loading recipe…";
  document.getElementById("modal-tags").innerHTML = "";
  document.getElementById("modal-ingredients").innerHTML = "";
  document.getElementById("modal-instructions").textContent = "";
  document.getElementById("modal-links").innerHTML = "";
  modal.show();

  try {
    const res = await fetch(`${API}lookup.php?i=${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const meal = data.meals && data.meals[0];
    if (!meal) throw new Error("Recipe not found");

    document.getElementById("modal-img").src = meal.strMealThumb;
    document.getElementById("modal-img").alt = meal.strMeal;
    document.getElementById("modal-id").textContent = `Meal ID ${meal.idMeal}`;
    document.getElementById("modal-name").textContent = meal.strMeal;
    document.getElementById("modal-tags").innerHTML = `
      <span class="tag-pill tag-category">${escapeHtml(meal.strCategory || "Meal")}</span>
      <span class="tag-pill tag-area">${escapeHtml(meal.strArea || "World")}</span>
      ${meal.strTags ? meal.strTags.split(",").slice(0, 2).map((t) => `<span class="tag-pill tag-area">${escapeHtml(t.trim())}</span>`).join("") : ""}
    `;
    document.getElementById("modal-ingredients").innerHTML = buildIngredientList(meal);
    document.getElementById("modal-instructions").textContent = meal.strInstructions || "No instructions available.";
    document.getElementById("modal-links").innerHTML = buildLinks(meal);
  } catch (err) {
    document.getElementById("modal-name").textContent = "Could not load recipe";
    document.getElementById("modal-instructions").textContent = err.message;
  }
}

// =========================================================
//  Event wiring
// =========================================================
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const term = searchInput.value.trim();
  if (!term) return;
  const count = parseInt(resultCount.value, 10) || 5;
  searchMeals(term, count);
});

showAllBtn.addEventListener("click", () => {
  renderMeals(allMeals);
  visibleCount = allMeals.length;
  showAllBtn.classList.add("d-none");
  resultTitle.textContent = resultTitle.textContent.replace(/(Results for "[^"]*" ·).*$/, `$1 all ${allMeals.length}`);
  scrollToResults();
});

// delegate "view full recipe" + category tiles
document.addEventListener("click", (e) => {
  const openBtn = e.target.closest(".meal-open-btn");
  if (openBtn) { openRecipe(openBtn.dataset.id); return; }
  const catCard = e.target.closest(".cat-result-card");
  if (catCard) { openRecipe(catCard.dataset.id); }
});

// quick search chips
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    searchInput.value = chip.dataset.term;
    resultCount.value = resultCount.value || 5;
    searchForm.requestSubmit();
  });
});

// navbar scroll state
const nav = document.querySelector(".glass-nav");
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  nav.classList.toggle("scrolled", y > 20);
  toTopBtn.classList.toggle("show", y > 700);
}, { passive: true });

toTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// =========================================================
//  Stat counter (animate when visible)
// =========================================================
function animateStats() {
  document.querySelectorAll(".stat-num").forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

const statsObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateStats();
      obs.disconnect();
    }
  });
}, { threshold: 0.4 });

const statsEl = document.querySelector(".stats-strip");
if (statsEl) statsObserver.observe(statsEl);

// =========================================================
//  Init
// =========================================================
loadCategories();
loadFeatured();
