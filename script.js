const STORAGE_KEY = "lifeLedgerGoals";

const categoryNames = {
  career: "Learning & Career",
  fitness: "Health & Fitness",
  travel: "Travel & Adventure",
  experiences: "Experiences"
};

const defaultGoals = [
  {
    id: 1,
    title: "Code a complete website myself",
    desc: "Design and build a responsive web project using HTML, CSS, and JavaScript.",
    category: "career",
    target: "2026",
    completed: true
  },
  {
    id: 2,
    title: "Run a 5K road race",
    desc: "Complete a 5-kilometer morning running event and build a consistent habit.",
    category: "fitness",
    target: "2026",
    completed: false
  }
];

let goals = loadGoals();
let activeStatus = "all";
let activeCategory = "all";

const grid = document.getElementById("milestones-grid");
const emptyState = document.getElementById("empty-state");
const progressBadge = document.getElementById("progress-badge");
const progressFill = document.getElementById("progress-fill");
const statTotal = document.getElementById("stat-total");
const statCompleted = document.getElementById("stat-completed");
const statPending = document.getElementById("stat-pending");
const statCategories = document.getElementById("stat-categories");

const form = document.getElementById("goal-form");
const titleInput = document.getElementById("goal-title");
const categoryInput = document.getElementById("goal-category");
const targetInput = document.getElementById("goal-target");
const descInput = document.getElementById("goal-desc");
const formFeedback = document.getElementById("form-feedback");

const filterButtons = document.querySelectorAll(".filter-btn");
const categoryFilter = document.getElementById("category-filter");
const addSection = document.getElementById("add-goal");
const resetBtn = document.getElementById("reset-btn");

function loadGoals() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return defaultGoals.map((goal) => ({ ...goal }));
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaultGoals.map((goal) => ({ ...goal }));
  } catch (err) {
    return defaultGoals.map((goal) => ({ ...goal }));
  }
}

function saveGoals() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

function getNextId() {
  let maxId = 0;
  for (let i = 0; i < goals.length; i++) {
    if (goals[i].id > maxId) {
      maxId = goals[i].id;
    }
  }
  return maxId + 1;
}

function createGoalCard(goal) {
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
    if (activeStatus !== "all") {
      renderGoals();
    }
  });

  const label = document.createElement("label");
  label.className = "goal-card";
  label.htmlFor = checkbox.id;

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const tag = document.createElement("span");
  tag.className = "category-tag tag-" + goal.category;
  tag.textContent = categoryNames[goal.category] || "Experiences";
  meta.appendChild(tag);

  if (goal.target) {
    const targetBadge = document.createElement("span");
    targetBadge.className = "target-badge";
    targetBadge.textContent = goal.target;
    meta.appendChild(targetBadge);
  }

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = goal.title;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = goal.desc || "Added to your personal bucket list.";

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const statusText = document.createElement("span");
  statusText.className = "status-text";

  const boxVisual = document.createElement("div");
  boxVisual.className = "checkbox-visual";

  footer.appendChild(statusText);
  footer.appendChild(boxVisual);

  label.appendChild(meta);
  label.appendChild(title);
  label.appendChild(desc);
  label.appendChild(footer);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.title = "Delete goal";
  deleteBtn.setAttribute("aria-label", "Delete goal");
  deleteBtn.textContent = "×";

  deleteBtn.addEventListener("click", function () {
    goals = goals.filter((item) => item.id !== goal.id);
    saveGoals();
    renderGoals();
    updateStats();
  });

  wrapper.appendChild(checkbox);
  wrapper.appendChild(label);
  wrapper.appendChild(deleteBtn);

  return wrapper;
}

function renderGoals() {
  grid.innerHTML = "";

  const filtered = goals.filter((goal) => {
    const statusMatch =
      activeStatus === "all" ||
      (activeStatus === "completed" && goal.completed) ||
      (activeStatus === "pending" && !goal.completed);

    const categoryMatch = activeCategory === "all" || goal.category === activeCategory;
    return statusMatch && categoryMatch;
  });

  if (filtered.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    filtered.forEach((goal) => {
      grid.appendChild(createGoalCard(goal));
    });
  }
}

function updateStats() {
  const total = goals.length;
  let completed = 0;
  const usedCategories = new Set();

  goals.forEach((goal) => {
    if (goal.completed) {
      completed++;
    }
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
}

function goToAddGoal() {
  addSection.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => {
    titleInput.focus();
  }, 300);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  const target = targetInput.value.trim();
  const category = categoryInput.value;

  if (!title) {
    titleInput.focus();
    return;
  }

  const newGoal = {
    id: getNextId(),
    title: title,
    desc: desc,
    category: category,
    target: target,
    completed: false
  };

  goals.push(newGoal);
  saveGoals();

  activeStatus = "all";
  activeCategory = "all";
  categoryFilter.value = "all";
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });

  renderGoals();
  updateStats();
  form.reset();

  formFeedback.textContent = "Goal added!";
  setTimeout(() => {
    formFeedback.textContent = "";
  }, 2500);

  document.getElementById("milestones").scrollIntoView({ behavior: "smooth" });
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
});

resetBtn.addEventListener("click", function () {
  goals = defaultGoals.map((goal) => ({ ...goal }));
  activeStatus = "all";
  activeCategory = "all";
  categoryFilter.value = "all";
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });
  saveGoals();
  renderGoals();
  updateStats();
});

["nav-add-btn", "hero-add-btn", "quick-add-btn", "empty-add-btn"].forEach((id) => {
  const button = document.getElementById(id);
  if (button) {
    button.addEventListener("click", goToAddGoal);
  }
});

renderGoals();
updateStats();
