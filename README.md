# MealDB Recipe Finder

A responsive recipe search webpage built with **HTML**, **CSS**, **JavaScript** and the **Bootstrap 5** framework, powered by [TheMealDB](https://www.themealdb.com) public API.

## Features

- 🔎 Search meals by any text using `https://www.themealdb.com/api/json/v1/1/search.php?s=typedtext` (the typed word(s) replace `typedtext`)
- 🍽️ Each result card shows: **Meal ID**, **Meal Name**, **Meal Image**, **Meal Title** (category & area) and full **Cooking Instruction**
- 🔢 Asks the user **how many results** they want to see — only that many meals are displayed even if the API returns more
- ✅ **SHOW ALL** button reveals the remaining meals from the API response
- 🧹 Searching a new term **clears the previous results** and the new results appear from the **top of the page**
- 📌 Professional look using **Bootstrap 5** + custom CSS (responsive, hover effects, gradient header)
- 📎 Header and footer on every view

## How to use

1. Open `index.html` in a browser (or serve the folder with any static server).
2. Type a meal name (e.g. `chicken`).
3. Enter how many results you want in the UI (default 5).
4. Click **Search**.
5. Click **SHOW ALL** to display every meal the API found.

## API

```
https://www.themealdb.com/api/json/v1/1/search.php?s=<your search text>
```

No API key required (test key `1` is used by default).

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page structure: header, search form, results grid, footer |
| `style.css` | Custom professional styling |
| `app.js` | API fetch, rendering, result limit, SHOW ALL logic |

## Push history

Development follows a required push schedule: first push right after the basic HTML structure, regular pushes during development, and the final push within 2.5 hours of the first push.
