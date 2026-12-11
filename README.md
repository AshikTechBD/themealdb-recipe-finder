# Forkful — Recipe Finder

A premium, image-rich recipe search webpage built with **HTML**, **CSS**, **JavaScript** and **Bootstrap 5**, powered by [TheMealDB](https://www.themealdb.com) public API.

## Features

- 🔎 Search meals by any text using `https://www.themealdb.com/api/json/v1/1/search.php?s=typedtext`
- 🍽️ Each result card shows: **Meal ID**, **Meal Name**, **Meal Image**, **Meal Title** (category & area) and full **Cooking Instruction**
- 🔢 Asks the user **how many results** they want to see — only that many meals are displayed even if the API returns more
- ✅ **SHOW ALL** button reveals the remaining meals from the API response
- 🧹 Searching a new term **clears the previous results** and new results appear from the top
- 🖼️ Lots of pictures: full-bleed hero photo, an 8-card category browser, a bento-style featured gallery, and rich recipe modals with images + ingredients
- 🗂️ Browse by **category** (data from `categories.php` + `filter.php`) — click any dish for the full recipe
- 📖 Detailed recipe modal via `lookup.php` (image, ingredients & measures, instructions, video/source links)
- ♡ **Favorites** — save any recipe with the heart button (stored in `localStorage`) and reopen them from the nav
- 🎲 **Surprise me** — instantly fetch a random dish with `random.php` and open its recipe
- 🔗 **Shareable deep links** (`#recipe=<id>`) plus a one-tap **Copy link** button in the recipe modal
- ✨ **Premium UX** — shimmering skeleton loaders, recent-search chips (saved in `localStorage`), result sorting (name/category/cuisine), an interactive ingredient checklist while cooking, and a print-friendly recipe layout
- 💎 Professional design with Google Fonts (Fraunces + Inter), glassmorphism navbar, animations, gradients and full responsiveness
- 📎 Header and footer on every view

## How to use

1. Open `index.html` in a browser (or serve the folder with any static server).
2. Type a meal name (e.g. `chicken`), or tap a **popular chip**.
3. Enter how many results you want in the UI (default 5).
4. Click **Search**.
5. Click **Show all** to display every meal the API found.
6. Tap a **category**, a **featured dish**, or **View full recipe** to open the recipe modal.

## API endpoints used

```
https://www.themealdb.com/api/json/v1/1/search.php?s=<text>   search
https://www.themealdb.com/api/json/v1/1/filter.php?c=<cat>     category dishes
https://www.themealdb.com/api/json/v1/1/categories.php         category list
https://www.themealdb.com/api/json/v1/1/lookup.php?i=<id>      full recipe
```

No API key required.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure: navbar, hero, stats, categories, featured, results, recipe modal, footer |
| `style.css` | Custom premium styling (design tokens, bento grid, cards, modal, responsive) |
| `app.js` | API fetch, rendering, result limit, SHOW ALL, categories, featured gallery, recipe modal |

## Push history

Development follows a required push schedule: first push right after the basic HTML structure, regular pushes during development, and the final push within 2.5 hours of the first push.
