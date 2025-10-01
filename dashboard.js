let currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = "index.html";

const sections = {
  dashboard: document.getElementById('dashboardSection'),
  tasks: document.getElementById('tasksSection'),
  addTask: document.getElementById('addTaskSection'),
  trash: document.getElementById('trashSection'),
  profile: document.getElementById('profileSection')
};

const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');

sidebarToggle.addEventListener('click', () => {
  const isCollapsed = sidebar.classList.contains('collapsed');
  if (isCollapsed) {
    sidebar.classList.remove('collapsed');
    document.body.classList.add('sidebar-open');
  } else {
    sidebar.classList.add('collapsed');
    document.body.classList.remove('sidebar-open');
  }
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    Object.values(sections).forEach(s => s.style.display = 'none');
    const section = link.dataset.section;
    if (sections[section]) sections[section].style.display = 'block';
    if(section === 'dashboard') renderDashboard();
    if(section === 'tasks') renderFullTasks();
    if(section === 'trash') renderTrash();

    if(window.innerWidth <= 768) {
      sidebar.classList.add('collapsed');
      document.body.classList.remove('sidebar-open');
    }
  });
});

document.getElementById('profileName').value = currentUser.name;
document.getElementById('profileEmail').value = currentUser.email;

document.getElementById('updateProfileForm').addEventListener('submit', e => {
  e.preventDefault();
  currentUser.name = document.getElementById('profileName').value;
  const pass = document.getElementById('profilePassword').value;
  if (pass) currentUser.password = pass;
  let users = JSON.parse(localStorage.getItem('tm_users')) || {};
  users[currentUser.email] = currentUser;
  localStorage.setItem('tm_users', JSON.stringify(users));
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  showToast('Profile updated!');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
});

let tasks = JSON.parse(localStorage.getItem(`${currentUser.email}_tasks`)) || [];
let trash = JSON.parse(localStorage.getItem(`${currentUser.email}_trash`)) || [];

const taskList = document.getElementById('task-list');
const fullTaskList = document.getElementById('fullTaskList');
const trashList = document.getElementById('trashList');
const progressBar = document.getElementById('progress-bar');
const taskSummary = document.getElementById('task-summary');
const toast = document.getElementById('toast');

function saveTasks() { localStorage.setItem(`${currentUser.email}_tasks`, JSON.stringify(tasks)); }
function saveTrash() { localStorage.setItem(`${currentUser.email}_trash`, JSON.stringify(trash)); }

function renderDashboard() {
  taskList.innerHTML = '';
  if (tasks.length === 0) {
    taskList.innerHTML = `<p class="no-task">No tasks yet. Add one to get started 🚀</p>`;
  } else {
    tasks.forEach((t, i) => {
      const li = document.createElement('li');
      const today = new Date().toISOString().split('T')[0];
      const overdue = !t.completed && t.due < today;
      const priorityColor = t.priority === 'High' ? '#ff4d4d' : t.priority === 'Medium' ? '#ffa500' : '#4caf50';
      li.style.borderLeft = `5px solid ${priorityColor}`;
      li.innerHTML = `
        <input type="checkbox" data-index="${i}" ${t.completed ? 'checked' : ''}>
        <span style="text-decoration:${t.completed?'line-through':'none'}; color:${overdue?'red':'black'}">
          ${t.title} (Due: ${t.due})
        </span>
        <button data-edit="${i}">Edit</button>
        <button data-del="${i}">Delete</button>
        <ul>
          ${(t.subtasks||[]).map((s,j)=>`
            <li>
              <input type="checkbox" data-task="${i}" data-sub="${j}" ${s.done?'checked':''}>
              ${s.title}
            </li>`).join('')}
        </ul>
        <button data-subtask="${i}">+ Subtask</button>
      `;
      taskList.appendChild(li);
    });
  }
  updateProgress();
}

function updateProgress() {
  // Calculate progress including subtasks
  let totalItems = 0;
  let completedItems = 0;
  tasks.forEach(t => {
    totalItems++;
    if(t.completed) completedItems++;
    if(t.subtasks && t.subtasks.length) {
      totalItems += t.subtasks.length;
      completedItems += t.subtasks.filter(s => s.done).length;
    }
  });
  const percent = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;
  progressBar.style.width = percent + '%';
  progressBar.innerText = percent + '%';
  taskSummary.innerText = `You've completed ${completedItems} of ${totalItems} tasks and subtasks!`;
}

function renderFullTasks() {
  fullTaskList.innerHTML = '';
  tasks.forEach((t, i) => {
    fullTaskList.innerHTML += `
      <li>
        ${t.title} (Due: ${t.due}, Priority: ${t.priority})
        <button data-del="${i}">Delete</button>
      </li>`;
  });
}

function renderTrash() {
  trashList.innerHTML = '';
  trash.forEach((t, i) => {
    trashList.innerHTML += `
      <li>
        ${t.title} (Due: ${t.due})
        <button data-restore="${i}">Restore</button>
        <button data-deltrash="${i}">Delete Permanently</button>
      </li>`;
  });
}

document.getElementById('addTaskForm').addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value;
  const due = document.getElementById('taskDue').value;
  const priority = prompt("Set priority: High / Medium / Low", "Medium") || "Medium";
  if (!title || !due) return showToast("Please fill all fields!");
  tasks.push({title, due, completed:false, subtasks:[], priority});
  saveTasks();
  document.getElementById('addTaskForm').reset();
  renderDashboard();
  renderFullTasks();
  showToast("Task added successfully!");
});

taskList.addEventListener('change', e => {
  if(e.target.dataset.index) {
    const i = e.target.dataset.index;
    tasks[i].completed = e.target.checked;
    saveTasks();
    renderDashboard();
  }
  if(e.target.dataset.task && e.target.dataset.sub) {
    const t = e.target.dataset.task;
    const s = e.target.dataset.sub;
    tasks[t].subtasks[s].done = e.target.checked;
    saveTasks();
    renderDashboard();
  }
});

taskList.addEventListener('click', e => {
  if(e.target.dataset.del) {
    const i = e.target.dataset.del;
    trash.push(tasks[i]); tasks.splice(i,1);
    saveTasks(); saveTrash();
    renderDashboard(); renderFullTasks(); renderTrash();
    showToast("Task moved to trash!");
  }
  if(e.target.dataset.edit) {
    const i = e.target.dataset.edit;
    const newTitle = prompt("Edit task title:", tasks[i].title);
    const newDue = prompt("Edit due date (YYYY-MM-DD):", tasks[i].due);
    const newPriority = prompt("Edit priority: High/Medium/Low", tasks[i].priority);
    if(newTitle) tasks[i].title=newTitle;
    if(newDue) tasks[i].due=newDue;
    if(newPriority) tasks[i].priority=newPriority;
    saveTasks(); renderDashboard(); renderFullTasks();
    showToast("Task updated!");
  }
  if(e.target.dataset.subtask) {
    const i = e.target.dataset.subtask;
    const sub = prompt("Enter subtask:");
    if(sub) tasks[i].subtasks.push({title:sub, done:false});
    saveTasks(); renderDashboard(); renderFullTasks();
  }
});

fullTaskList.addEventListener('click', e => {
  if(e.target.dataset.del) {
    const i = e.target.dataset.del;
    trash.push(tasks[i]); tasks.splice(i,1);
    saveTasks(); saveTrash();
    renderDashboard(); renderFullTasks(); renderTrash();
    showToast("Task moved to trash!");
  }
});

trashList.addEventListener('click', e => {
  if(e.target.dataset.restore) {
    const i = e.target.dataset.restore;
    tasks.push(trash[i]); trash.splice(i,1);
    saveTasks(); saveTrash();
    renderDashboard(); renderFullTasks(); renderTrash();
    showToast("Task restored!");
  }
  if(e.target.dataset.deltrash) {
    const i = e.target.dataset.deltrash;
    trash.splice(i,1);
    saveTrash(); renderTrash();
    showToast("Task permanently deleted!");
  }
});

function showToast(msg) {
  toast.innerText = msg;
  toast.className = 'show';
  setTimeout(() => { toast.className = toast.className.replace('show',''); }, 3000);
}

// Initial render
renderDashboard();
renderFullTasks();
renderTrash();

// Initialize sidebar collapsed on load for mobile screens
if(window.innerWidth <= 768) {
  sidebar.classList.add('collapsed');
}
