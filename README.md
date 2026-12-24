# Life Ledger — Bucket List

A simple bucket list web app built with plain HTML, CSS, and JavaScript. Break big goals into small sub-goals, follow your progress as a visual journey flowchart, and save everything in the browser without any login or backend.

Live site: https://vikas-555.github.io/My_Bucket_List/

## Features

- Add sub-goals (steps) to any goal and view them as a visual journey flowchart inside each card
- Completing all steps automatically completes the goal and shows a celebration banner with a confetti pop
- Distinct card colors and icons for each category (Learning & Career, Health & Fitness, Travel & Adventure, Experiences)
- Goal composer with category picker tiles, priority levels (High / Medium / Low), target year chips, draft steps, and a live card preview
- Progress bar, total steps counter, and clickable category breakdown bars update automatically
- Search goals or steps, sort (Newest, Oldest, Priority, Target Year), and filter by status or category
- Edit existing goals, delete with an undo toast, and clear completed goals
- Everything saves automatically in the browser using `localStorage`
- Reset option in the footer to bring back the 2 starter goals
- Responsive layout for desktop and mobile

## Files

- `index.html` - page structure and add-goal composer
- `style.css` - clean app layout, category colors, flowchart styles, and mobile rules
- `script.js` - sub-goal journey flowchart, stats, filters, add/edit/delete logic, and `localStorage`

## How to run

Just open `index.html` in a browser (or run it with VS Code Live Server). No installs or build steps needed.

## Note

Goals are stored locally in your browser's `localStorage`, so clearing site data or opening it on another device will start with the default 2 goals.
