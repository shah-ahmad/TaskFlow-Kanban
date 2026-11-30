// Task Flow keeps the board in one array and redraws the columns after changes.
const STORAGE_KEY = 'taskflow.tasks.v1';
const STATUSES = ['todo', 'in-progress', 'completed'];
const STATUS_LABELS = {
  todo: 'To do',
  'in-progress': 'In progress',
  completed: 'Completed'
};

const taskForm = document.querySelector('#task-form');
const taskDialog = document.querySelector('#task-dialog');
const titleInput = document.querySelector('#task-title');
const descriptionInput = document.querySelector('#task-description');
const categoryInput = document.querySelector('#task-category');
const priorityInput = document.querySelector('#task-priority');
const searchInput = document.querySelector('#search-input');
const categoryFilter = document.querySelector('#category-filter');
const toast = document.querySelector('#toast');
const themeToggle = document.querySelector('#theme-toggle');

let tasks = loadTasks();
let toastTimer;

// Read saved tasks safely so invalid or old browser data does not break the board.
function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(savedTasks)) return [];

    return savedTasks.filter((task) =>
      task && typeof task.id === 'string' &&
      typeof task.title === 'string' &&
      typeof task.category === 'string' &&
      ['Low', 'Medium', 'High'].includes(task.priority) &&
      STATUSES.includes(task.status)
    ).map((task) => ({
      id: task.id,
      title: task.title,
      description: typeof task.description === 'string' ? task.description : '',
      category: task.category,
      priority: task.priority,
      status: task.status
    }));
  } catch (error) {
    console.warn('Could not load saved tasks:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save tasks:', error);
    showToast('Could not save tasks in this browser.');
  }
}

function createTask(title, description, category, priority) {
  return {
    id: makeId(),
    title,
    description,
    category,
    priority,
    status: 'todo'
  };
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function addTask(event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  tasks.unshift(createTask(
    title,
    descriptionInput.value.trim(),
    categoryInput.value,
    priorityInput.value
  ));
  saveTasks();
  renderBoard();
  taskForm.reset();
  priorityInput.value = 'Medium';
  taskDialog.close();
  showToast('Task added to your board.');
}

function changeStatus(taskId, newStatus) {
  if (!STATUSES.includes(newStatus)) return;
  tasks = tasks.map((task) => task.id === taskId ? { ...task, status: newStatus } : task);
  saveTasks();
  renderBoard();
}

function deleteTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;
  tasks = tasks.filter((item) => item.id !== taskId);
  saveTasks();
  renderBoard();
  showToast('Task deleted.');
}

function getVisibleTasks() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();
  const category = categoryFilter.value;
  return tasks.filter((task) => {
    const matchesTitle = task.title.toLocaleLowerCase().includes(searchTerm);
    const matchesCategory = category === 'all' || task.category === category;
    return matchesTitle && matchesCategory;
  });
}

function renderBoard() {
  const lists = {
    todo: document.querySelector('#list-todo'),
    'in-progress': document.querySelector('#list-in-progress'),
    completed: document.querySelector('#list-completed')
  };
  const visibleTasks = getVisibleTasks();
  const counts = { todo: 0, 'in-progress': 0, completed: 0 };

  Object.values(lists).forEach((list) => { list.replaceChildren(); });
  visibleTasks.forEach((task) => {
    counts[task.status] += 1;
    lists[task.status].append(createTaskCard(task));
  });

  STATUSES.forEach((status) => {
    const list = lists[status];
    document.querySelector(`#count-${status}`).textContent = counts[status];
    if (list.childElementCount === 0) {
      list.append(createEmptyState(tasks.length === 0));
    }
  });

  document.querySelector('#active-count').textContent = tasks.filter((task) => task.status !== 'completed').length;
  document.querySelector('#completed-count').textContent = tasks.filter((task) => task.status === 'completed').length;
  renderOtherPages();
}

function renderOtherPages() {
  const taskList = document.querySelector('#all-tasks-list');
  taskList.replaceChildren();
  if (tasks.length === 0) {
    const message = document.createElement('p');
    message.className = 'page-empty';
    message.textContent = 'No tasks yet. Add your first task.';
    taskList.append(message);
  } else {
    tasks.forEach((task) => taskList.append(createTaskCard(task)));
  }

  const counts = STATUSES.map((status) => ({
    label: STATUS_LABELS[status],
    value: tasks.filter((task) => task.status === status).length
  }));
  const overview = document.querySelector('#overview-grid');
  overview.replaceChildren();
  counts.forEach(({ label, value }) => {
    const card = document.createElement('article');
    card.className = 'overview-card';
    const number = document.createElement('strong');
    number.textContent = value;
    const caption = document.createElement('span');
    caption.textContent = label;
    card.append(number, caption);
    overview.append(card);
  });
}

function showPage() {
  const page = location.hash.slice(1) || 'dashboard';
  const selectedPage = ['dashboard', 'tasks', 'overview', 'settings'].includes(page) ? page : 'dashboard';
  document.querySelectorAll('.page-view').forEach((view) => {
    view.hidden = view.dataset.page !== selectedPage;
  });
  document.querySelectorAll('[data-page-link]').forEach((link) => {
    const isSelected = link.dataset.pageLink === selectedPage;
    link.classList.toggle('is-active', isSelected);
    if (isSelected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function createEmptyState(isBoardEmpty) {
  const state = document.createElement('div');
  state.className = 'empty-state';

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 48 56');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<path d="M16 7h-5a4 4 0 0 0-4 4v37a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4V11a4 4 0 0 0-4-4h-5"/><rect x="15" y="3" width="18" height="9" rx="3"/><path d="m15 27 3 3 6-7m-9 16 3 3 6-7m4-7h6m-6 14h6"/>';

  const heading = document.createElement('strong');
  heading.textContent = isBoardEmpty ? 'Nothing here yet.' : 'No matching tasks.';
  const message = document.createElement('p');
  message.textContent = isBoardEmpty ? 'Add a task to get started.' : 'Try changing your search or category.';
  state.append(icon, heading, message);

  if (isBoardEmpty) {
    const addButton = document.createElement('button');
    addButton.className = 'empty-add-button';
    addButton.type = 'button';
    addButton.innerHTML = '<span aria-hidden="true">＋</span> Add a task';
    addButton.addEventListener('click', openTaskDialog);
    state.append(addButton);
  }
  return state;
}

function createTaskCard(task) {
  const card = document.createElement('article');
  card.className = 'task-card';

  const top = document.createElement('div');
  top.className = 'task-card-top';
  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title;
  const priority = document.createElement('span');
  priority.className = `priority priority-${task.priority.toLowerCase()}`;
  priority.textContent = task.priority;
  top.append(title, priority);
  card.append(top);

  if (task.description) {
    const description = document.createElement('p');
    description.className = 'task-description';
    description.textContent = task.description;
    card.append(description);
  }

  const meta = document.createElement('div');
  meta.className = 'task-meta';
  const category = document.createElement('span');
  category.className = 'category-tag';
  category.textContent = task.category;
  meta.append(category);
  card.append(meta);

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  const status = document.createElement('select');
  status.className = 'status-select';
  status.setAttribute('aria-label', `Move ${task.title} to another column`);
  STATUSES.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = STATUS_LABELS[value];
    option.selected = task.status === value;
    status.append(option);
  });
  status.addEventListener('change', () => changeStatus(task.id, status.value));

  const remove = document.createElement('button');
  remove.className = 'delete-button';
  remove.type = 'button';
  remove.textContent = 'Delete';
  remove.setAttribute('aria-label', `Delete ${task.title}`);
  remove.addEventListener('click', () => deleteTask(task.id));
  actions.append(status, remove);
  card.append(actions);
  return card;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2300);
}

function openTaskDialog() {
  taskDialog.showModal();
  titleInput.focus();
}

document.querySelector('#open-form-button').addEventListener('click', openTaskDialog);
document.querySelector('#close-form-button').addEventListener('click', () => taskDialog.close());
document.querySelector('#cancel-form-button').addEventListener('click', () => taskDialog.close());
taskForm.addEventListener('submit', addTask);
searchInput.addEventListener('input', renderBoard);
categoryFilter.addEventListener('change', renderBoard);
taskDialog.addEventListener('click', (event) => {
  if (event.target === taskDialog) taskDialog.close();
});

renderBoard();
showPage();
window.addEventListener('hashchange', showPage);
document.querySelectorAll('.page-add-button').forEach((button) => {
  button.addEventListener('click', openTaskDialog);
});
themeToggle.checked = localStorage.getItem('taskflow.dark-mode') === 'true';
document.body.classList.toggle('dark-mode', themeToggle.checked);
themeToggle.addEventListener('change', () => {
  document.body.classList.toggle('dark-mode', themeToggle.checked);
  localStorage.setItem('taskflow.dark-mode', themeToggle.checked);
});
document.querySelector('.profile-button').addEventListener('click', () => {
  showToast('You are using your personal workspace.');
});
