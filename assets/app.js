/** @typedef {{ id: string, text: string, deadline: string, status: 'pending' | 'completed' }} Task */

/** @type {Task[]} */
const tasks = [];

const dashboard = document.querySelector(".dashboard");
const taskForm = document.querySelector(".task-form");
const taskInput = document.querySelector("#task-input");
const deadlineInput = document.querySelector("#deadline-input");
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
 * Renders every task in `tasks` into the active list and syncs empty-state visibility.
 */
function renderTasks() {
  taskList.replaceChildren();

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = "task-list__item";
    item.dataset.id = task.id;
    item.dataset.status = task.status;

    const text = document.createElement("span");
    text.className = "task-list__text";
    text.textContent = task.text;

    const deadline = document.createElement("time");
    deadline.className = "task-list__deadline";
    deadline.dateTime = task.deadline;
    deadline.textContent = task.deadline
      ? `Due ${task.deadline}`
      : "No deadline";

    item.append(text, deadline);
    taskList.appendChild(item);
  }

  dashboard.classList.toggle("has-tasks", tasks.length > 0);
}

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
