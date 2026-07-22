/** @typedef {{ id: string, text: string, deadline: string, status: 'pending' | 'completed' }} Task */
/** @typedef {'all' | 'pending' | 'completed'} FilterMode */
/** @typedef {'default' | 'deadline'} SortMode */

/** @type {Task[]} */
const tasks = [];

/** @type {FilterMode} */
let activeFilter = "all";

/** @type {SortMode} */
let activeSort = "default";

const dashboard = document.querySelector(".dashboard");
const taskControls = document.querySelector(".task-controls");
const filterButtons = document.querySelectorAll("[data-filter]");
const sortSelect = document.querySelector("#task-sort");
const taskForm = document.querySelector(".task-form");
const taskInput = document.querySelector("#task-input");
const deadlineInput = document.querySelector("#deadline-input");
const emptyState = document.querySelector(".empty-state");
const emptyStateTitle = document.querySelector(".empty-state__title");
const emptyStateMessage = document.querySelector(".empty-state__message");
const taskList = document.querySelector("#task-list");

/**
 * @returns {string}
 */
function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * @returns {Task[]}
 */
function getVisibleTasks() {
  /** @type {Task[]} */
  let visible = tasks;

  if (activeFilter === "pending") {
    visible = visible.filter((entry) => entry.status === "pending");
  } else if (activeFilter === "completed") {
    visible = visible.filter((entry) => entry.status === "completed");
  }

  if (activeSort === "deadline") {
    return [...visible].sort((left, right) => {
      if (!left.deadline && !right.deadline) {
        return 0;
      }
      if (!left.deadline) {
        return 1;
      }
      if (!right.deadline) {
        return -1;
      }
      return left.deadline.localeCompare(right.deadline);
    });
  }

  return visible;
}

/**
 * @param {string} taskId
 */
function toggleTaskStatus(taskId) {
  const task = tasks.find((entry) => entry.id === taskId);
  if (!task) {
    return;
  }

  task.status = task.status === "completed" ? "pending" : "completed";
  renderTasks();
}

/**
 * Updates empty-state copy for the active filter when no tasks match.
 */
function syncEmptyState() {
  const hasAnyTasks = tasks.length > 0;
  const visibleTasks = getVisibleTasks();

  dashboard.classList.toggle("has-tasks", hasAnyTasks);
  taskControls.hidden = !hasAnyTasks;

  if (!hasAnyTasks) {
    emptyState.hidden = false;
    emptyStateTitle.textContent = "No tasks yet.";
    emptyStateMessage.textContent = "Enjoy your day!";
    return;
  }

  if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    if (activeFilter === "pending") {
      emptyStateTitle.textContent = "No pending tasks.";
      emptyStateMessage.textContent = "Everything here is complete.";
    } else if (activeFilter === "completed") {
      emptyStateTitle.textContent = "No completed tasks.";
      emptyStateMessage.textContent = "Finish a task to see it here.";
    }
    return;
  }

  emptyState.hidden = true;
}

/**
 * Renders filtered and sorted tasks into the list without a page refresh.
 */
function renderTasks() {
  syncEmptyState();

  const visibleTasks = getVisibleTasks();
  taskList.classList.add("is-updating");
  taskList.replaceChildren();

  for (const task of visibleTasks) {
    const item = document.createElement("li");
    item.className = "task-list__item";
    item.dataset.id = task.id;
    item.dataset.status = task.status;

    if (task.status === "completed") {
      item.classList.add("task-list__item--completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-list__checkbox";
    checkbox.checked = task.status === "completed";
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.status === "completed" ? "pending" : "completed"}`);
    checkbox.addEventListener("change", () => {
      toggleTaskStatus(task.id);
    });

    const body = document.createElement("div");
    body.className = "task-list__body";

    const text = document.createElement("span");
    text.className = "task-list__text";
    text.textContent = task.text;

    const deadline = document.createElement("time");
    deadline.className = "task-list__deadline";
    deadline.dateTime = task.deadline;
    deadline.textContent = task.deadline
      ? `Due ${task.deadline}`
      : "No deadline";

    body.append(text, deadline);
    item.append(checkbox, body);
    taskList.appendChild(item);
  }

  requestAnimationFrame(() => {
    taskList.classList.remove("is-updating");
  });
}

/**
 * @param {FilterMode} filter
 */
function setActiveFilter(filter) {
  activeFilter = filter;

  for (const button of filterButtons) {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }

  renderTasks();
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    if (filter === "all" || filter === "pending" || filter === "completed") {
      setActiveFilter(filter);
    }
  });
}

sortSelect.addEventListener("change", () => {
  const sort = sortSelect.value;
  if (sort === "default" || sort === "deadline") {
    activeSort = sort;
    renderTasks();
  }
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();
  const deadline = deadlineInput.value.trim();

  if (!text) {
    taskInput.focus();
    return;
  }

  /** @type {Task} */
  const task = {
    id: createTaskId(),
    text,
    deadline,
    status: "pending",
  };

  tasks.push(task);
  renderTasks();

  taskForm.reset();
  taskInput.focus();
});
