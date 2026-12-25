const STORAGE_KEY = "lifeLedgerGoalsV3";
const THEME_KEY = "lifeLedgerTheme";

const categoryMeta = {
  career: { label: "Learning & Career", icon: "🎓" },
  fitness: { label: "Health & Fitness", icon: "🏃" },
  travel: { label: "Travel & Adventure", icon: "✈️" },
  experiences: { label: "Experiences", icon: "✨" }
};

const priorityRank = { high: 1, medium: 2, low: 3 };
const priorityLabels = { high: "High", medium: "Medium", low: "Low" };

const defaultGoals = [
  {
    id: 1,
    title: "Code a complete website myself",
    desc: "Design and build a responsive web project using HTML, CSS, and JavaScript.",
    category: "career",
    priority: "high",
    target: "2026",
    completed: true,
    steps: [
      { id: 1, text: "Sketch the page layout", done: true },
      { id: 2, text: "Build HTML & CSS sections", done: true },
      { id: 3, text: "Add JS features & deploy", done: true }
    ]
  },
  {
    id: 2,
    title: "Run a 5K road race",
    desc: "Complete a 5-kilometer morning running event and build a consistent habit.",
    category: "fitness",
    priority: "medium",
    target: "2026",
    completed: false,
    steps: [
      { id: 1, text: "Get comfortable running shoes", done: true },
      { id: 2, text: "Run 2 km without stopping", done: false },
      { id: 3, text: "Finish a 4 km practice jog", done: false },
      { id: 4, text: "Cross the 5K finish line", done: false }
    ]
  }
];

let goals = loadGoals();
let expandedIds = new Set([2]);
let celebratingId = null;
let draftSteps = [];
let activeStatus = "all";
let activeCategory = "all";
let searchQuery = "";
let activeSort = "newest";
let editingId = null;
let lastDeleted = null;
let toastTimer = null;

const grid = document.getElementById("milestones-grid");
const goalsCountEl = document.getElementById("goals-count");
const emptyState = document.getElementById("empty-state");
const progressBadge = document.getElementById("progress-badge");
const progressFill = document.getElementById("progress-fill");
const statTotal = document.getElementById("stat-total");
const statCompleted = document.getElementById("stat-completed");
const statPending = document.getElementById("stat-pending");
const statSteps = document.getElementById("stat-steps");
const breakdownEl = document.getElementById("category-breakdown");

const searchInput = document.getElementById("search-input");
const searchClearBtn = document.getElementById("search-clear-btn");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const sortSelect = document.getElementById("sort-select");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryFilter = document.getElementById("category-filter");

const addSection = document.getElementById("add-goal");
const composerHeading = document.getElementById("composer-heading");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const submitGoalBtn = document.getElementById("submit-goal-btn");

const form = document.getElementById("goal-form");
const titleInput = document.getElementById("goal-title");
const categoryInput = document.getElementById("goal-category");
const priorityInput = document.getElementById("goal-priority");
const targetInput = document.getElementById("goal-target");
const descInput = document.getElementById("goal-desc");
const charCount = document.getElementById("char-count");
const draftStepInput = document.getElementById("draft-step-input");
const addDraftStepBtn = document.getElementById("add-draft-step-btn");
const draftStepsList = document.getElementById("draft-steps-list");

const catTiles = document.querySelectorAll(".cat-tile");
const prioButtons = document.querySelectorAll(".prio-btn");
const targetChips = document.querySelectorAll(".target-chip");
const templateChips = document.querySelectorAll(".template-chip");

const goalTemplates = {
  trek: {
    title: "Solo mountain trek",
    category: "travel",
    desc: "Plan a scenic Himalayan trail, pack light, and reach the summit.",
    steps: ["Pick trail & check weather", "Book travel & homestay", "Pack gear & complete trek"]
  },
  books: {
    title: "Read 12 books",
    category: "experiences",
    desc: "Finish one thoughtful book every month across fiction and non-fiction.",
    steps: ["Make a 12-book reading list", "Read 20 minutes daily", "Write short notes after each book"]
  },
  guitar: {
    title: "Learn guitar",
    category: "experiences",
    desc: "Master basic open chords and play three favorite songs smoothly.",
    steps: ["Learn 5 basic open chords", "Practice strumming 15 mins a day", "Play a full song from start to finish"]
  },
  savings: {
    title: "Save an emergency fund",
    category: "career",
    desc: "Build a 6-month safety cushion in a separate high-interest account.",
    steps: ["Calculate monthly essential expenses", "Set up automatic monthly transfer", "Reach 6-month savings target"]
  }
};

const previewWrap = document.getElementById("live-preview-wrap");
const previewIcon = document.getElementById("preview-icon");
const previewTag = document.getElementById("preview-tag");
const previewPriority = document.getElementById("preview-priority");
const previewTarget = document.getElementById("preview-target");
const previewTitle = document.getElementById("preview-title");
const previewDesc = document.getElementById("preview-desc");
const previewTrail = document.getElementById("preview-trail");
const previewWatermark = document.getElementById("preview-watermark");
const previewJourneyFlow = document.getElementById("preview-journey-flow");

const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFileInput = document.getElementById("import-file-input");
const clearCompletedBtn = document.getElementById("clear-completed-btn");
const resetBtn = document.getElementById("reset-btn");

const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-msg");
const toastUndo = document.getElementById("toast-undo");
const themeToggleBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  if (themeToggleBtn) {
    themeToggleBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    themeToggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", function () {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });
}

function cloneDefaults() {
  return defaultGoals.map((g) => ({
    ...g,
    steps: g.steps.map((s) => ({ ...s }))
  }));
}

function loadGoals() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneDefaults();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return cloneDefaults();
    return parsed.map((g) => ({
      id: g.id,
      title: g.title || "Untitled goal",
      desc: g.desc || "",
      category: categoryMeta[g.category] ? g.category : "experiences",
      priority: priorityRank[g.priority] ? g.priority : "medium",
      target: g.target || "",
      completed: Boolean(g.completed),
      steps: Array.isArray(g.steps)
        ? g.steps.map((s, idx) => ({
            id: s.id || idx + 1,
            text: String(s.text || ""),
            done: Boolean(s.done)
          }))
        : []
    }));
  } catch (err) {
    return cloneDefaults();
  }
}

function saveGoals() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

function getNextId(items) {
  let maxId = 0;
  items.forEach((item) => {
    if (item.id > maxId) maxId = item.id;
  });
  return maxId + 1;
}

function showToast(message, canUndo) {
  toastMsg.textContent = message;
  toastUndo.hidden = !canUndo;
  toast.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
    if (!canUndo) lastDeleted = null;
  }, canUndo ? 5000 : 2600);
}

toastUndo.addEventListener("click", function () {
  if (!lastDeleted) return;
  goals.splice(lastDeleted.index, 0, lastDeleted.goal);
  lastDeleted = null;
  toast.hidden = true;
  saveGoals();
  renderGoals();
  updateStats();
  showToast("Goal restored", false);
});

function buildMiniTrail(steps) {
  const container = document.createElement("div");
  container.className = "mini-trail";

  if (!steps || steps.length === 0) {
    const empty = document.createElement("span");
    empty.className = "trail-text";
    empty.style.marginLeft = "0";
    empty.textContent = "No steps yet — click View journey to add sub-goals";
    container.appendChild(empty);
    return container;
  }

  const dotsWrap = document.createElement("div");
  dotsWrap.className = "trail-dots";

  let doneCount = 0;
  steps.forEach((step, idx) => {
    if (step.done) doneCount++;
    const dot = document.createElement("span");
    dot.className = "trail-dot" + (step.done ? " done" : "");
    dotsWrap.appendChild(dot);

    if (idx < steps.length - 1) {
      const line = document.createElement("span");
      line.className = "trail-line" + (step.done && steps[idx + 1].done ? " done" : "");
      dotsWrap.appendChild(line);
    }
  });

  const label = document.createElement("span");
  label.className = "trail-text";
  label.textContent = doneCount + "/" + steps.length + " steps";

  container.appendChild(dotsWrap);
  container.appendChild(label);
  return container;
}

function addConfetti(panel) {
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  const colors = ["#166534", "#f59e0b", "#0284c7", "#9333ea", "#ec4899", "#22c55e"];

  for (let i = 0; i < 18; i++) {
    const dot = document.createElement("span");
    dot.className = "confetti-dot";
    const angle = (Math.PI * 2 * i) / 18;
    const distance = 60 + Math.random() * 110;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 30;
    dot.style.backgroundColor = colors[i % colors.length];
    dot.style.setProperty("--tx", tx.toFixed(0) + "px");
    dot.style.setProperty("--ty", ty.toFixed(0) + "px");
    layer.appendChild(dot);
  }

  panel.appendChild(layer);
  setTimeout(() => {
    layer.remove();
  }, 1000);
}

function buildJourneyPanel(goal) {
  const panel = document.createElement("div");
  panel.className = "journey-panel";

  const doneCount = goal.steps.filter((s) => s.done).length;

  const header = document.createElement("div");
  header.className = "journey-header";

  const title = document.createElement("span");
  title.className = "journey-title";
  title.textContent = goal.completed ? "Completed journey" : "Your path to this goal";

  const caption = document.createElement("span");
  caption.className = "journey-caption";
  caption.textContent =
    goal.steps.length === 0
      ? "Add small steps to map your route"
      : doneCount + " of " + goal.steps.length + " steps checked off";

  header.appendChild(title);
  header.appendChild(caption);
  panel.appendChild(header);

  if (goal.completed) {
    const banner = document.createElement("div");
    banner.className = "celebration-banner";

    const emoji = document.createElement("span");
    emoji.className = "celebration-emoji";
    emoji.textContent = "🏆";

    const textWrap = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = "Goal accomplished!";
    const sub = document.createElement("span");
    sub.textContent =
      goal.steps.length > 0
        ? "Look at every small step that got you here."
        : "Nice work — you checked this one off your list!";
    textWrap.appendChild(heading);
    textWrap.appendChild(sub);

    banner.appendChild(emoji);
    banner.appendChild(textWrap);
    panel.appendChild(banner);
  }

  const flowchart = document.createElement("div");
  flowchart.className = "flowchart";

  const startNode = document.createElement("div");
  startNode.className = "flow-node flow-start";
  startNode.textContent = "🚩 Start";
  flowchart.appendChild(startNode);

  if (goal.steps.length === 0) {
    const seg = document.createElement("div");
    seg.className = "flow-seg";
    const arrow = document.createElement("span");
    arrow.className = "flow-arrow";
    arrow.textContent = "→";
    const empty = document.createElement("span");
    empty.className = "flow-empty";
    empty.textContent = "Add your first step below";
    seg.appendChild(arrow);
    seg.appendChild(empty);
    flowchart.appendChild(seg);
  } else {
    goal.steps.forEach((step, idx) => {
      const seg = document.createElement("div");
      seg.className = "flow-seg";

      const arrow = document.createElement("span");
      arrow.className = "flow-arrow" + (step.done ? " is-lit" : "");
      arrow.textContent = "→";
      seg.appendChild(arrow);

      const node = document.createElement("div");
      node.className = "flow-node flow-step" + (step.done ? " is-step-done" : "");

      const badge = document.createElement("span");
      badge.className = "step-badge";
      badge.textContent = step.done ? "✓" : String(idx + 1);

      const stepLabel = document.createElement("span");
      stepLabel.className = "step-label";
      stepLabel.textContent = step.text;

      function toggleStep() {
        step.done = !step.done;
        const allDone = goal.steps.length > 0 && goal.steps.every((s) => s.done);
        if (allDone && !goal.completed) {
          goal.completed = true;
          celebratingId = goal.id;
          showToast("All steps done — goal completed! 🏆", false);
        } else if (!allDone && goal.completed) {
          goal.completed = false;
        }
        saveGoals();
        renderGoals();
        updateStats();
      }

      badge.addEventListener("click", toggleStep);
      stepLabel.addEventListener("click", toggleStep);

      const delStep = document.createElement("button");
      delStep.type = "button";
      delStep.className = "step-del";
      delStep.title = "Remove step";
      delStep.setAttribute("aria-label", "Remove step");
      delStep.textContent = "×";
      delStep.addEventListener("click", function () {
        goal.steps = goal.steps.filter((item) => item.id !== step.id);
        saveGoals();
        renderGoals();
        updateStats();
      });

      node.appendChild(badge);
      node.appendChild(stepLabel);
      node.appendChild(delStep);
      seg.appendChild(node);
      flowchart.appendChild(seg);
    });
  }

  const endSeg = document.createElement("div");
  endSeg.className = "flow-seg";

  const endArrow = document.createElement("span");
  endArrow.className = "flow-arrow" + (goal.completed ? " is-lit" : "");
  endArrow.textContent = "→";

  const finishNode = document.createElement("div");
  finishNode.className = "flow-node flow-finish" + (goal.completed ? " is-finished" : "");
  finishNode.textContent = goal.completed ? "🏆 Done!" : "🏁 " + goal.title;

  endSeg.appendChild(endArrow);
  endSeg.appendChild(finishNode);
  flowchart.appendChild(endSeg);

  panel.appendChild(flowchart);

  const addRow = document.createElement("div");
  addRow.className = "add-step-row";

  const stepInput = document.createElement("input");
  stepInput.type = "text";
  stepInput.className = "add-step-input";
  stepInput.placeholder = "Add a small step leading to this goal...";
  stepInput.maxLength = 70;

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn-outline btn-sm";
  addBtn.textContent = "+ Add step";

  function handleAddStep() {
    const text = stepInput.value.trim();
    if (!text) {
      stepInput.focus();
      return;
    }
    goal.steps.push({ id: getNextId(goal.steps), text: text, done: goal.completed });
    saveGoals();
    renderGoals();
    updateStats();
  }

  addBtn.addEventListener("click", handleAddStep);
  stepInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddStep();
    }
  });

  addRow.appendChild(stepInput);
  addRow.appendChild(addBtn);
  panel.appendChild(addRow);

  if (celebratingId === goal.id) {
    addConfetti(panel);
    celebratingId = null;
  }

  return panel;
}

function createGoalCard(goal) {
  const meta = categoryMeta[goal.category] || categoryMeta.experiences;
  const isExpanded = expandedIds.has(goal.id);

  const wrapper = document.createElement("div");
  wrapper.className =
    "card-wrapper card-" +
    goal.category +
    (goal.completed ? " is-done" : "") +
    (isExpanded ? " is-expanded" : "");

  const card = document.createElement("article");
  card.className = "goal-card";

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "card-action-btn";
  editBtn.title = "Edit goal";
  editBtn.setAttribute("aria-label", "Edit goal");
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", function () {
    startEditGoal(goal);
  });

  const dupBtn = document.createElement("button");
  dupBtn.type = "button";
  dupBtn.className = "card-action-btn";
  dupBtn.title = "Duplicate goal";
  dupBtn.setAttribute("aria-label", "Duplicate goal");
  dupBtn.textContent = "⧉";
  dupBtn.addEventListener("click", function () {
    const copy = {
      id: getNextId(goals),
      title: goal.title + " (Copy)",
      desc: goal.desc,
      category: goal.category,
      priority: goal.priority,
      target: goal.target,
      completed: false,
      steps: goal.steps.map((s, idx) => ({
        id: idx + 1,
        text: s.text,
        done: false
      }))
    };
    goals.push(copy);
    expandedIds.add(copy.id);
    saveGoals();
    renderGoals();
    updateStats();
    showToast("Goal duplicated!", false);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "card-action-btn delete-btn";
  deleteBtn.title = "Delete goal";
  deleteBtn.setAttribute("aria-label", "Delete goal");
  deleteBtn.textContent = "×";
  deleteBtn.addEventListener("click", function () {
    const idx = goals.findIndex((item) => item.id === goal.id);
    if (idx === -1) return;
    lastDeleted = { goal: goals[idx], index: idx };
    goals.splice(idx, 1);
    expandedIds.delete(goal.id);
    if (editingId === goal.id) resetComposer();
    saveGoals();
    renderGoals();
    updateStats();
    showToast("Goal deleted", true);
  });

  actions.appendChild(editBtn);
  actions.appendChild(dupBtn);
  actions.appendChild(deleteBtn);

  function toggleMainComplete() {
    goal.completed = !goal.completed;
    if (goal.completed) {
      goal.steps.forEach((s) => { s.done = true; });
      expandedIds.add(goal.id);
      celebratingId = goal.id;
      showToast("Goal completed! 🏆", false);
    } else {
      showToast("Moved back to in progress", false);
    }
    saveGoals();
    renderGoals();
    updateStats();
  }

  const mainClick = document.createElement("div");
  mainClick.className = "card-main-click";
  mainClick.addEventListener("click", function () {
    if (expandedIds.has(goal.id)) {
      expandedIds.delete(goal.id);
    } else {
      expandedIds.add(goal.id);
    }
    renderGoals();
  });

  const head = document.createElement("div");
  head.className = "card-head";

  const icon = document.createElement("span");
  icon.className = "card-icon";
  icon.textContent = meta.icon;

  const headText = document.createElement("div");
  headText.className = "card-head-text";

  const tag = document.createElement("span");
  tag.className = "category-tag tag-" + goal.category;
  tag.textContent = meta.label;

  const badges = document.createElement("div");
  badges.className = "card-badges";

  const prioPill = document.createElement("span");
  prioPill.className = "priority-pill prio-" + goal.priority;
  prioPill.textContent = priorityLabels[goal.priority];
  badges.appendChild(prioPill);

  if (goal.target) {
    const targetBadge = document.createElement("span");
    targetBadge.className = "target-badge";
    targetBadge.textContent = goal.target;
    badges.appendChild(targetBadge);
  }

  headText.appendChild(tag);
  headText.appendChild(badges);
  head.appendChild(icon);
  head.appendChild(headText);

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = goal.title;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = goal.desc || "Added to your personal bucket list.";

  mainClick.appendChild(head);
  mainClick.appendChild(title);
  mainClick.appendChild(desc);
  mainClick.appendChild(buildMiniTrail(goal.steps));

  const watermark = document.createElement("span");
  watermark.className = "card-watermark";
  watermark.setAttribute("aria-hidden", "true");
  watermark.textContent = meta.icon;

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const journeyBtn = document.createElement("button");
  journeyBtn.type = "button";
  journeyBtn.className = "journey-toggle-btn";
  journeyBtn.textContent = isExpanded ? "Hide journey ▴" : "View journey ▾";
  journeyBtn.addEventListener("click", function () {
    if (expandedIds.has(goal.id)) {
      expandedIds.delete(goal.id);
    } else {
      expandedIds.add(goal.id);
    }
    renderGoals();
  });

  const completeBtn = document.createElement("button");
  completeBtn.type = "button";
  completeBtn.className = "complete-toggle";
  completeBtn.addEventListener("click", toggleMainComplete);

  const statusLbl = document.createElement("span");
  statusLbl.className = "card-status-lbl";
  statusLbl.textContent = goal.completed ? "Completed" : "Mark done";

  const checkBox = document.createElement("span");
  checkBox.className = "checkbox-visual";
  checkBox.textContent = goal.completed ? "✓" : "";

  completeBtn.appendChild(statusLbl);
  completeBtn.appendChild(checkBox);

  footer.appendChild(journeyBtn);
  footer.appendChild(completeBtn);

  card.appendChild(actions);
  card.appendChild(mainClick);
  if (isExpanded) {
    card.appendChild(buildJourneyPanel(goal));
  }
  card.appendChild(watermark);
  card.appendChild(footer);

  wrapper.appendChild(card);
  return wrapper;
}

function getSortedGoals(list) {
  const copy = list.slice();
  if (activeSort === "oldest") {
    copy.sort((a, b) => a.id - b.id);
  } else if (activeSort === "newest") {
    copy.sort((a, b) => b.id - a.id);
  } else if (activeSort === "priority") {
    copy.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  } else if (activeSort === "target") {
    copy.sort((a, b) => (a.target || "zzz").localeCompare(b.target || "zzz"));
  }
  return copy;
}

function renderGoals() {
  grid.innerHTML = "";
  const query = searchQuery.trim().toLowerCase();

  const filtered = goals.filter((goal) => {
    const statusMatch =
      activeStatus === "all" ||
      (activeStatus === "completed" && goal.completed) ||
      (activeStatus === "pending" && !goal.completed);

    const categoryMatch = activeCategory === "all" || goal.category === activeCategory;
    const stepMatch = goal.steps.some((s) => s.text.toLowerCase().includes(query));
    const searchMatch =
      !query ||
      goal.title.toLowerCase().includes(query) ||
      goal.desc.toLowerCase().includes(query) ||
      stepMatch;

    return statusMatch && categoryMatch && searchMatch;
  });

  const sorted = getSortedGoals(filtered);

  if (goalsCountEl) {
    if (sorted.length === goals.length) {
      goalsCountEl.textContent = goals.length + (goals.length === 1 ? " goal" : " goals");
    } else {
      goalsCountEl.textContent = sorted.length + " of " + goals.length + " shown";
    }
  }

  if (sorted.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    sorted.forEach((goal) => {
      grid.appendChild(createGoalCard(goal));
    });
  }
}

function renderCategoryBreakdown() {
  breakdownEl.innerHTML = "";
  Object.keys(categoryMeta).forEach((key) => {
    const meta = categoryMeta[key];
    const items = goals.filter((g) => g.category === key);
    const done = items.filter((g) => g.completed).length;
    const pct = items.length === 0 ? 0 : Math.round((done / items.length) * 100);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "mini-stat mini-" + key + (activeCategory === key ? " is-active" : "");

    const top = document.createElement("div");
    top.className = "mini-stat-top";

    const name = document.createElement("span");
    name.textContent = meta.icon + " " + meta.label.split(" ")[0];

    const count = document.createElement("span");
    count.className = "mini-stat-count";
    count.textContent = done + "/" + items.length;

    top.appendChild(name);
    top.appendChild(count);

    const track = document.createElement("div");
    track.className = "mini-track";

    const fill = document.createElement("div");
    fill.className = "mini-fill";
    fill.style.width = pct + "%";
    track.appendChild(fill);

    card.appendChild(top);
    card.appendChild(track);

    card.addEventListener("click", function () {
      activeCategory = activeCategory === key ? "all" : key;
      categoryFilter.value = activeCategory;
      renderGoals();
      renderCategoryBreakdown();
    });

    breakdownEl.appendChild(card);
  });
}

function updateStats() {
  const total = goals.length;
  let completed = 0;
  let totalSteps = 0;
  let doneSteps = 0;

  goals.forEach((goal) => {
    if (goal.completed) completed++;
    totalSteps += goal.steps.length;
    doneSteps += goal.steps.filter((s) => s.done).length;
  });

  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressBadge.textContent = completed + " of " + total + " achieved (" + percent + "%)";
  progressFill.style.width = percent + "%";
  statTotal.textContent = total;
  statCompleted.textContent = completed;
  statPending.textContent = pending;
  statSteps.textContent = doneSteps + "/" + totalSteps;

  renderCategoryBreakdown();
}

function setCategoryPicker(category) {
  categoryInput.value = category;
  catTiles.forEach((tile) => {
    tile.classList.toggle("active", tile.dataset.category === category);
  });
  updatePreview();
}

function setPriorityPicker(priority) {
  priorityInput.value = priority;
  prioButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.priority === priority);
  });
  updatePreview();
}

function renderDraftSteps() {
  draftStepsList.innerHTML = "";
  draftSteps.forEach((step, idx) => {
    const pill = document.createElement("span");
    pill.className = "draft-step-pill";
    const text = document.createElement("span");
    text.textContent = idx + 1 + ". " + step.text;
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", function () {
      draftSteps.splice(idx, 1);
      renderDraftSteps();
      updatePreview();
    });
    pill.appendChild(text);
    pill.appendChild(removeBtn);
    draftStepsList.appendChild(pill);
  });
}

function addDraftStep() {
  const text = draftStepInput.value.trim();
  if (!text) return;
  draftSteps.push({ id: getNextId(draftSteps), text: text, done: false });
  draftStepInput.value = "";
  renderDraftSteps();
  updatePreview();
}

function updatePreview() {
  const category = categoryInput.value || "career";
  const priority = priorityInput.value || "medium";
  const meta = categoryMeta[category] || categoryMeta.experiences;

  previewWrap.className = "card-wrapper preview-wrap card-" + category;
  previewIcon.textContent = meta.icon;
  previewWatermark.textContent = meta.icon;

  previewTag.className = "category-tag tag-" + category;
  previewTag.textContent = meta.label;

  previewPriority.className = "priority-pill prio-" + priority;
  previewPriority.textContent = priorityLabels[priority];

  const targetVal = targetInput.value.trim();
  if (targetVal) {
    previewTarget.textContent = targetVal;
    previewTarget.hidden = false;
  } else {
    previewTarget.hidden = true;
  }

  previewTitle.textContent = titleInput.value.trim() || "Your next big milestone";
  previewDesc.textContent = descInput.value.trim() || "Write a short note and add small steps below.";
  charCount.textContent = descInput.value.length + " / 160";

  previewTrail.innerHTML = "";
  const mini = buildMiniTrail(draftSteps);
  previewTrail.className = mini.className;
  while (mini.firstChild) {
    previewTrail.appendChild(mini.firstChild);
  }

  if (previewJourneyFlow) {
    previewJourneyFlow.innerHTML = "";
    const startPill = document.createElement("span");
    startPill.className = "preview-flow-node preview-flow-start";
    startPill.textContent = "🚩 Start";
    previewJourneyFlow.appendChild(startPill);

    draftSteps.forEach((step, idx) => {
      const arrow = document.createElement("span");
      arrow.className = "preview-flow-arrow";
      arrow.textContent = "→";
      previewJourneyFlow.appendChild(arrow);

      const stepPill = document.createElement("span");
      stepPill.className = "preview-flow-node";
      stepPill.textContent = (idx + 1) + ". " + step.text;
      previewJourneyFlow.appendChild(stepPill);
    });

    const endArrow = document.createElement("span");
    endArrow.className = "preview-flow-arrow";
    endArrow.textContent = "→";
    previewJourneyFlow.appendChild(endArrow);

    const endPill = document.createElement("span");
    endPill.className = "preview-flow-node preview-flow-finish";
    endPill.textContent = "🏁 " + (titleInput.value.trim() || "Goal");
    previewJourneyFlow.appendChild(endPill);
  }
}

function resetComposer() {
  editingId = null;
  draftSteps = [];
  form.reset();
  setCategoryPicker("career");
  setPriorityPicker("medium");
  renderDraftSteps();
  composerHeading.textContent = "Log a New Goal";
  submitGoalBtn.textContent = "+ Add to Bucket List";
  cancelEditBtn.hidden = true;
  updatePreview();
}

function startEditGoal(goal) {
  editingId = goal.id;
  draftSteps = goal.steps.map((s) => ({ ...s }));
  titleInput.value = goal.title;
  descInput.value = goal.desc;
  targetInput.value = goal.target;
  setCategoryPicker(goal.category);
  setPriorityPicker(goal.priority);
  renderDraftSteps();
  composerHeading.textContent = "Update Goal";
  submitGoalBtn.textContent = "Save Changes";
  cancelEditBtn.hidden = false;
  updatePreview();
  goToAddGoal();
}

function goToAddGoal() {
  addSection.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => {
    titleInput.focus();
  }, 300);
}

catTiles.forEach((tile) => {
  tile.addEventListener("click", function () {
    setCategoryPicker(tile.dataset.category);
  });
});

prioButtons.forEach((btn) => {
  btn.addEventListener("click", function () {
    setPriorityPicker(btn.dataset.priority);
  });
});

targetChips.forEach((chip) => {
  chip.addEventListener("click", function () {
    targetInput.value = chip.dataset.target;
    updatePreview();
  });
});

templateChips.forEach((chip) => {
  chip.addEventListener("click", function () {
    const tpl = goalTemplates[chip.dataset.template];
    if (!tpl) return;
    titleInput.value = tpl.title;
    descInput.value = tpl.desc;
    setCategoryPicker(tpl.category);
    draftSteps = tpl.steps.map((text, idx) => ({ id: idx + 1, text: text, done: false }));
    renderDraftSteps();
    updatePreview();
    showToast("Template loaded — customize or add it!", false);
  });
});

[titleInput, descInput, targetInput].forEach((input) => {
  input.addEventListener("input", updatePreview);
});

addDraftStepBtn.addEventListener("click", addDraftStep);
draftStepInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    addDraftStep();
  }
});

cancelEditBtn.addEventListener("click", resetComposer);

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  const pendingStepText = draftStepInput.value.trim();
  if (pendingStepText) {
    draftSteps.push({ id: getNextId(draftSteps), text: pendingStepText, done: false });
  }

  if (editingId !== null) {
    const existing = goals.find((item) => item.id === editingId);
    if (existing) {
      existing.title = title;
      existing.desc = descInput.value.trim();
      existing.target = targetInput.value.trim();
      existing.category = categoryInput.value;
      existing.priority = priorityInput.value;
      existing.steps = draftSteps.map((s) => ({ ...s }));
    }
    showToast("Goal updated!", false);
  } else {
    const newGoal = {
      id: getNextId(goals),
      title: title,
      desc: descInput.value.trim(),
      category: categoryInput.value,
      priority: priorityInput.value,
      target: targetInput.value.trim(),
      completed: false,
      steps: draftSteps.map((s) => ({ ...s }))
    };
    goals.push(newGoal);
    expandedIds.add(newGoal.id);
    activeStatus = "all";
    activeCategory = "all";
    searchQuery = "";
    searchInput.value = "";
    categoryFilter.value = "all";
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === "all");
    });
    showToast("New goal added!", false);
  }

  saveGoals();
  resetComposer();
  renderGoals();
  updateStats();
  document.getElementById("milestones").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", function () {
  searchQuery = searchInput.value;
  if (searchClearBtn) searchClearBtn.hidden = searchQuery.length === 0;
  renderGoals();
});

if (searchClearBtn) {
  searchClearBtn.addEventListener("click", function () {
    searchQuery = "";
    searchInput.value = "";
    searchClearBtn.hidden = true;
    searchInput.focus();
    renderGoals();
  });
}

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", function () {
    activeStatus = "all";
    activeCategory = "all";
    searchQuery = "";
    searchInput.value = "";
    if (searchClearBtn) searchClearBtn.hidden = true;
    categoryFilter.value = "all";
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === "all");
    });
    renderGoals();
    renderCategoryBreakdown();
  });
}

sortSelect.addEventListener("change", function () {
  activeSort = sortSelect.value;
  renderGoals();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    activeStatus = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderGoals();
  });
});

categoryFilter.addEventListener("change", function () {
  activeCategory = categoryFilter.value;
  renderGoals();
  renderCategoryBreakdown();
});

if (exportBtn) {
  exportBtn.addEventListener("click", function () {
    const blob = new Blob([JSON.stringify(goals, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "life-ledger-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Exported goals backup!", false);
  });
}

if (importBtn && importFileInput) {
  importBtn.addEventListener("click", function () {
    importFileInput.value = "";
    importFileInput.click();
  });

  importFileInput.addEventListener("change", function () {
    const file = importFileInput.files && importFileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error("Invalid format");

        goals = parsed.map((g, idx) => ({
          id: typeof g.id === "number" ? g.id : idx + 1,
          title: String(g.title || "Untitled goal"),
          desc: String(g.desc || ""),
          category: categoryMeta[g.category] ? g.category : "experiences",
          priority: priorityRank[g.priority] ? g.priority : "medium",
          target: String(g.target || ""),
          completed: Boolean(g.completed),
          steps: Array.isArray(g.steps)
            ? g.steps.map((s, sIdx) => ({
                id: typeof s.id === "number" ? s.id : sIdx + 1,
                text: String(s.text || ""),
                done: Boolean(s.done)
              }))
            : []
        }));

        expandedIds = new Set();
        saveGoals();
        renderGoals();
        updateStats();
        showToast("Imported " + goals.length + " goal" + (goals.length === 1 ? "" : "s") + "!", false);
      } catch (err) {
        showToast("Invalid JSON backup file", false);
      }
    };
    reader.readAsText(file);
  });
}

clearCompletedBtn.addEventListener("click", function () {
  const before = goals.length;
  goals = goals.filter((goal) => !goal.completed);
  const removed = before - goals.length;
  if (removed === 0) {
    showToast("No completed goals to clear", false);
    return;
  }
  saveGoals();
  renderGoals();
  updateStats();
  showToast("Cleared " + removed + " completed goal" + (removed === 1 ? "" : "s"), false);
});

resetBtn.addEventListener("click", function () {
  goals = cloneDefaults();
  expandedIds = new Set([2]);
  activeStatus = "all";
  activeCategory = "all";
  searchQuery = "";
  activeSort = "newest";
  searchInput.value = "";
  sortSelect.value = "newest";
  categoryFilter.value = "all";
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });
  resetComposer();
  saveGoals();
  renderGoals();
  updateStats();
  showToast("Sample goals restored", false);
});

["nav-add-btn", "hero-add-btn", "quick-add-btn", "empty-add-btn"].forEach((id) => {
  const button = document.getElementById(id);
  if (button) button.addEventListener("click", goToAddGoal);
});

document.addEventListener("keydown", function (event) {
  const tag = document.activeElement ? document.activeElement.tagName : "";
  const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (document.activeElement && document.activeElement.isContentEditable);

  if (event.key === "Escape" && editingId !== null) {
    resetComposer();
    showToast("Edit cancelled", false);
    return;
  }

  if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === "/") {
    event.preventDefault();
    searchInput.focus();
  } else if (event.key === "n" || event.key === "N") {
    event.preventDefault();
    goToAddGoal();
  }
});

updatePreview();
renderGoals();
updateStats();
