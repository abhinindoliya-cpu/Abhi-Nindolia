const STORAGE_KEY = "daily-tasks";

const form = document.getElementById("add-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const taskCount = document.getElementById("task-count");
const clearCompletedBtn = document.getElementById("clear-completed");
const todayDate = document.getElementById("today-date");
const template = document.getElementById("task-template");
const filterButtons = document.querySelectorAll(".filters__btn");

let tasks = loadTasks();
let filter = "all";

todayDate.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
  });

  input.value = "";
  saveAndRender();
  input.focus();
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveAndRender();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("filters__btn--active", active);
      b.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getVisibleTasks() {
  switch (filter) {
    case "active":
      return tasks.filter((t) => !t.completed);
    case "completed":
      return tasks.filter((t) => t.completed);
    default:
      return tasks;
  }
}

function render() {
  const visible = getVisibleTasks();
  list.innerHTML = "";

  visible.forEach((task) => {
    const node = template.content.cloneNode(true);
    const item = node.querySelector(".task-item");
    const checkbox = node.querySelector(".task-item__checkbox");
    const text = node.querySelector(".task-item__text");
    const deleteBtn = node.querySelector(".task-item__delete");

    item.dataset.id = task.id;
    if (task.completed) item.classList.add("task-item--completed");

    checkbox.checked = task.completed;
    text.textContent = task.text;

    checkbox.addEventListener("change", () => toggleTask(task.id));
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    list.appendChild(node);
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  taskCount.textContent =
    activeCount === 1 ? "1 task left" : `${activeCount} tasks left`;

  const showEmpty = visible.length === 0;
  emptyState.hidden = !showEmpty;
  list.hidden = showEmpty;

  clearCompletedBtn.hidden = completedCount === 0;
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveAndRender();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveAndRender();
}

function saveAndRender() {
  saveTasks();
  render();
}

render();
