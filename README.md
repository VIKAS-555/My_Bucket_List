# Life Ledger — Bucket List

A simple bucket list web app built with plain HTML, CSS, and JavaScript. Break big goals into small sub-goals, follow your progress as a visual journey flowchart, and save everything in the browser without any login or backend.

Live site: https://vikas-555.github.io/My_Bucket_List/

## Features

- Add sub-goals (steps) to any goal and view them as a visual journey flowchart inside each card
- Completing all steps automatically completes the goal and shows a celebration banner with a confetti pop
- Distinct card colors and icons for each category (Learning & Career, Health & Fitness, Travel & Adventure, Experiences)
- Symmetrical goal composer with quick starter templates, category picker tiles, priority levels (High / Medium / Low), target year chips, draft steps, live card preview, and live journey steps preview
- Progress bar, total steps counter, and clickable category breakdown bars update automatically
- Search goals or steps (with one-click clear), sort (Newest, Oldest, Priority, Target Year), filter by status or category, and reset filters from the empty state
- Edit existing goals, duplicate goals (`⧉`), delete with an undo toast, and clear completed goals
- Dark mode toggle in the navbar saved to `localStorage`
- Export and import your bucket list as a JSON backup from the footer
- Keyboard shortcuts: `/` to focus search, `n` to add a new goal, `Escape` to cancel editing
- Print-friendly checklist stylesheet and responsive layout for desktop, tablet, and mobile

## Files

- `index.html` - page structure and add-goal composer
- `style.css` - clean app layout, category colors, flowchart styles, and mobile rules
- `script.js` - sub-goal journey flowchart, stats, filters, add/edit/delete logic, and `localStorage`

## How to run

Just open `index.html` in a browser (or run it with VS Code Live Server). No installs or build steps needed.

## Note

Goals are stored locally in your browser's `localStorage`, so clearing site data or opening it on another device will start with the default 2 goals.
