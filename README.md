# Life Ledger — Bucket List

A simple bucket list web app built with plain HTML, CSS, and JavaScript. You can add goals, mark them as completed, filter through them, and track your progress without any login or backend.

Live site: https://vikas-555.github.io/My_Bucket_List/

## Features

- Distinct card colors, icons, and watermarks for each category (Learning & Career, Health & Fitness, Travel & Adventure, Experiences)
- Visual goal composer with category picker tiles, priority levels (High / Medium / Low), target year chips, and a live card preview
- Click anywhere on a goal card to mark it completed or in progress
- Progress bar, counters, and clickable category breakdown bars update automatically
- Search by keyword, sort (Newest, Oldest, Priority, Target Year), and filter by status or category
- Edit existing goals, delete with an undo toast, and clear completed goals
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
