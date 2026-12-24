# Life Ledger — Bucket List

A simple bucket list web app built with plain HTML, CSS, and JavaScript. You can add goals, mark them as completed, filter through them, and track your progress without any login or backend.

Live site: https://vikas-555.github.io/My_Bucket_List/

## Features

- Add new goals with a title, category, optional target year, and a short note
- Click anywhere on a goal card to mark it completed or in progress
- Progress bar and counters update automatically (total, completed, pending, categories)
- Filter goals by status (All, Pending, Completed) and by category
- Delete goals you don't need anymore
- Everything saves automatically in the browser using `localStorage`
- Reset option in the footer to bring back the 2 starter goals
- Responsive layout for desktop and mobile

## Files

- `index.html` - page structure and add-goal form
- `style.css` - layout, colors, cards, and responsive styles
- `script.js` - progress tracking, filters, add/delete logic, and `localStorage`

## How to run

Just open `index.html` in a browser (or run it with VS Code Live Server). No installs or build steps needed.

## Note

Goals are stored locally in your browser's `localStorage`, so clearing site data or opening it on another device will start with the default 2 goals.
