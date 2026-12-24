const STORAGE_KEY = "lifeLedgerGoals";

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
    completed: true
  },
  {
    id: 2,
    title: "Run a 5K road race",
    desc: "Complete a 5-kilometer morning running event and build a consistent habit.",
    category: "fitness",
    priority: "medium",
    target: "2026",
    completed: false
  }
];

let goals = loadGoals();
let activeStatus = "all";
let activeCategory = "all";
let searchQuery = "";
let activeSort = "newest";
let editingId = null;
let lastDeleted = null;
let toastTimer = null;

const grid = document.getElementById("milestones-grid");
const emptyState = document.getElementById("empty-state");
const progressBadge = document.getElementById("progress-badge");
const progressFill = document.getElementById("progress-fill");
const statTotal = document.getElementById("stat-total");
const statCompleted = document.getElementById("stat-completed");
const statPending = document.getElementById("stat-pending");
const statCategories = document.getElementById("stat-categories");
const breakdownEl = document.getElementById("category-breakdown");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryFilter = document.getElementById("category-filter");

const addSection = document.getElementById("add-goal");
const composerEyebrow = document.getElementById("composer-eyebrow");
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

const catTiles = document.querySelectorAll(".cat-tile");
const prioButtons = document.querySelectorAll(".prio-btn");
const targetChips = document.querySelectorAll(".target-chip");

const previewWrap = document.getElementById("live-preview-wrap");
const previewIcon = document.getElementById("preview-icon");
const previewTag = document.getElementById("preview-tag");
const previewPriority = document.getElementById("preview-priority");
const previewTarget = document.getElementById("preview-target");
const previewTitle = document.getElementById("preview-title");
const previewDesc = document.getElementById("preview-desc");
const previewWatermark = document.getElementById("preview-watermark");

const clearCompletedBtn = document.getElementById("clear-completed-btn");
const resetBtn = document.getElementById("reset-btn");

const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-msg");
const toastUndo = document.getElementById("toast-undo");

function loadGoals() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return defaultGoals.map((g) => ({ ...g }));
    }
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return defaultGoals.map((g) => ({ ...g }));
    }
    return parsed.map((g) => ({
      id: g.id,
      title: g.title || "Untitled goal",
      desc: g.desc || "",
      category: categoryMeta[g.category] ? g.category : "experiences",
      priority: priorityRank[g.priority] ? g.priority : "medium",
      target: g.target || "",
      completed: Boolean(g.completed)
    }));
  } catch (err) {
    return defaultGoals.map((g) => ({ ...g }));
  }
}

function saveGoals() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

function getNextId() {
  let maxId = 0;
  for (let i = 0; i < goals.length; i++) {
    if (goals[i].id > maxId) maxId = goals[i].id;
  }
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
  }, canUndo ? 5000 : 2500);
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
  previewDesc.textContent = descInput.value.trim() || "Write a short note to remind yourself why this goal matters.";
  charCount.textContent = descInput.value.length + " / 160";
}

function resetComposer() {
  editingId = null;
  form.reset();
  setCategoryPicker("career");
  setPriorityPicker("medium");
  composerEyebrow.textContent = "New Entry";
  composerHeading.textContent = "Log a New Milestone";
  submitGoalBtn.textContent = "+ Add to Bucket List";
  cancelEditBtn.hidden = true;
  updatePreview();
}

function startEditGoal(goal) {
  editingId = goal.id;
  titleInput.value = goal.title;
  descInput.value = goal.desc;
  targetInput.value = goal.target;
  setCategoryPicker(goal.category);
  setPriorityPicker(goal.priority);
  composerEyebrow.textContent = "Editing Entry";
  composerHeading.textContent = "Update Milestone";
  submitGoalBtn.textContent = "Save Changes";
  cancelEditBtn.hidden = false;
  updatePreview();
  goToAddGoal();
}

function createGoalCard(goal) {
  const meta = categoryMeta[goal.category] || categoryMeta.experiences;

  const wrapper = document.createElement("div");
  wrapper.className = "card-wrapper card-" + goal.category;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = "goal-" + goal.id;
  checkbox.className = "goal-check";
  checkbox.checked = goal.completed;

  checkbox.addEventListener("change", function () {
    goal.completed = checkbox.checked;
    saveGoals();
    updateStats();
    showToast(goal.completed ? "Marked as completed!" : "Moved back to in progress", false);
    if (activeStatus !== "all") {
      renderGoals();
    }
  });

  const label = document.createElement("label");
  label.className = "goal-card";
  label.htmlFor = checkbox.id;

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

  const watermark = document.createElement("span");
  watermark.className = "card-watermark";
  watermark.setAttribute("aria-hidden", "true");
  watermark.textContent = meta.icon;

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const statusText = document.createElement("span");
  statusText.className = "status-text";

  const boxVisual = document.createElement("div");
  boxVisual.className = "checkbox-visual";

  footer.appendChild(statusText);
  footer.appendChild(boxVisual);

  label.appendChild(head);
  label.appendChild(title);
  label.appendChild(desc);
  label.appendChild(watermark);
  label.appendChild(footer);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "card-action-btn edit-btn";
  editBtn.title = "Edit goal";
  editBtn.setAttribute("aria-label", "Edit goal");
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", function () {
    startEditGoal(goal);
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
    if (editingId === goal.id) resetComposer();
    saveGoals();
    renderGoals();
    updateStats();
    showToast("Goal deleted", true);
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  wrapper.appendChild(checkbox);
  wrapper.appendChild(label);
  wrapper.appendChild(actions);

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
    const searchMatch =
      !query ||
      goal.title.toLowerCase().includes(query) ||
      goal.desc.toLowerCase().includes(query);

    return statusMatch && categoryMatch && searchMatch;
  });

  const sorted = getSortedGoals(filtered);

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
  const usedCategories = new Set();

  goals.forEach((goal) => {
    if (goal.completed) completed++;
    usedCategories.add(goal.category);
  });

  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressBadge.textContent = completed + " of " + total + " achieved (" + percent + "%)";
  progressFill.style.width = percent + "%";
  statTotal.textContent = total;
  statCompleted.textContent = completed;
  statPending.textContent = pending;
  statCategories.textContent = usedCategories.size;

  renderCategoryBreakdown();
}

function goToAddGoal() {
  addSection.scrollIntoView({ behavior: "smooth", block: "center" });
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

[titleInput, descInput, targetInput].forEach((input) => {
  input.addEventListener("input", updatePreview);
});

cancelEditBtn.addEventListener("click", resetComposer);

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  const target = targetInput.value.trim();
  const category = categoryInput.value;
  const priority = priorityInput.value;

  if (!title) {
    titleInput.focus();
    return;
  }

  if (editingId !== null) {
    const existing = goals.find((item) => item.id === editingId);
    if (existing) {
      existing.title = title;
      existing.desc = desc;
      existing.target = target;
      existing.category = category;
      existing.priority = priority;
    }
    showToast("Milestone updated!", false);
  } else {
    goals.push({
      id: getNextId(),
      title: title,
      desc: desc,
      category: category,
      priority: priority,
      target: target,
      completed: false
    });
    activeStatus = "all";
    activeCategory = "all";
    searchQuery = "";
    searchInput.value = "";
    categoryFilter.value = "all";
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === "all");
    });
    showToast("New milestone added!", false);
  }

  saveGoals();
  resetComposer();
  renderGoals();
  updateStats();
  document.getElementById("milestones").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", function () {
  searchQuery = searchInput.value;
  renderGoals();
});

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
  goals = defaultGoals.map((g) => ({ ...g }));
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

updatePreview();
renderGoals();
updateStats();
