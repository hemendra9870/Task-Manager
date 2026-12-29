// Task Management Logic & State
let tasks = [];
let editMode = false;

// DOM Selectors
const tasksContainer = document.getElementById('tasks-container');
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const modalTitle = document.getElementById('modal-title');

// Inputs 
const taskIdInput = document.getElementById('task-id');
const taskTitleInput = document.getElementById('form-title');
const taskDescInput = document.getElementById('form-desc');
const taskDateInput = document.getElementById('form-date');
const taskPriorityInput = document.getElementById('form-priority');
const taskStatusInput = document.getElementById('form-status');
const titleError = document.getElementById('title-error');

// Filter & Search Controls
const searchBar = document.getElementById('search-bar');
const filterStatus = document.getElementById('filter-status');
const filterPriority = document.getElementById('filter-priority');
const btnClearFilters = document.getElementById('btn-clear-filters');

// Counters
const countAll = document.getElementById('count-all');
const countTodo = document.getElementById('count-todo');
const countProgress = document.getElementById('count-progress');
const countCompleted = document.getElementById('count-completed');

// Initial Setup
window.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
    updateDashboard();
});

// Event Bindings
document.getElementById('btn-open-add-modal').addEventListener('click', () => openModal());
document.getElementById('btn-close-modal').addEventListener('click', closeModal);
taskForm.addEventListener('submit', handleFormSubmit);
searchBar.addEventListener('input', renderTasks);
filterStatus.addEventListener('change', renderTasks);
filterPriority.addEventListener('change', renderTasks);
btnClearFilters.addEventListener('click', clearFilters);

// Load state
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks);
        } catch (e) {
            tasks = [];
        }
    } else {
        // Initial Mock Tasks
        tasks = [
            {
                id: '1',
                title: 'Setup Project Structure',
                desc: 'Split project into HTML, CSS, and JS files.',
                date: new Date().toISOString().split('T')[0],
                priority: 'High',
                status: 'Completed'
            },
            {
                id: '2',
                title: 'Verify Storage System',
                desc: 'Ensure local persistence features are operating.',
                date: new Date().toISOString().split('T')[0],
                priority: 'Medium',
                status: 'In Progress'
            }
        ];
        saveTasks();
    }
}

// Save state
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Stats recalculation
function updateDashboard() {
    countAll.textContent = tasks.length;
    countTodo.textContent = tasks.filter(t => t.status === 'To Do').length;
    countProgress.textContent = tasks.filter(t => t.status === 'In Progress').length;
    countCompleted.textContent = tasks.filter(t => t.status === 'Completed').length;
}

// Modal open
function openModal(task = null) {
    titleError.style.display = 'none';
    if (task) {
        editMode = true;
        modalTitle.textContent = 'Edit Task';
        taskIdInput.value = task.id;
        taskTitleInput.value = task.title;
        taskDescInput.value = task.desc;
        taskDateInput.value = task.date;
        taskPriorityInput.value = task.priority;
        taskStatusInput.value = task.status;
    } else {
        editMode = false;
        modalTitle.textContent = 'Add New Task';
        taskForm.reset();
        taskIdInput.value = '';
    }
    taskModal.style.display = 'flex';
}

// Modal close
function closeModal() {
    taskModal.style.display = 'none';
}

// Save trigger
function handleFormSubmit(e) {
    e.preventDefault();
    const title = taskTitleInput.value.trim();
    if (!title) {
        titleError.style.display = 'block';
    }

    const taskData = {
        id: editMode ? taskIdInput.value : Date.now().toString(),
        title: title,
        desc: taskDescInput.value.trim(),
        date: taskDateInput.value,
        priority: taskPriorityInput.value,
        status: taskStatusInput.value
    };

    if (editMode) {
        tasks = tasks.map(t => t.id === taskData.id ? taskData : t);
    } else {
        tasks.push(taskData);
    }

    saveTasks();
    updateDashboard();
    renderTasks();
    closeModal();
}

// Render dynamic card deck
function renderTasks() {
    const searchQuery = searchBar.value.toLowerCase();
    const statusVal = filterStatus.value;
    const priorityVal = filterPriority.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery);
        const matchesStatus = statusVal === '' || task.status === statusVal;
        const matchesPriority = priorityVal === '' || task.priority === priorityVal;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    tasksContainer.innerHTML = '';

    if (filteredTasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <h3>No Tasks Found</h3>
                <p>Try resetting the filters or add a new task to get started.</p>
                <button class="btn btn-primary" onclick="openModal()" style="margin-top: 15px;">+ Add New Task</button>
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const card = document.createElement('div');
        card.className = `task-card priority-${task.priority.toLowerCase()}`;
        
        let statusClass = 'status-todo';
        if (task.status === 'In Progress') statusClass = 'status-progress';
        if (task.status === 'Completed') statusClass = 'status-completed';

        card.innerHTML = `
            <div>
                <div class="task-header">
                    <span class="task-title">${escapeHTML(task.title)}</span>
                    <span class="badge badge-${task.priority.toLowerCase()}">${task.priority}</span>
                </div>
                <div class="task-description">${escapeHTML(task.desc) || '<i>No description provided</i>'}</div>
            </div>
            <div>
                <div class="task-meta">
                    <div class="task-date">
                        📅 <span>${task.date ? task.date : 'No due date'}</span>
                    </div>
                    <div>
                        <select onchange="updateTaskStatus('${task.id}', this.value)" class="input-field status-select ${statusClass}" style="padding: 5px; font-size: 0.8rem;">
                            <option value="To Do" ${task.status === 'To Do' ? 'selected' : ''}>To Do</option>
                            <option value="In Progress" ${task.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Completed" ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-secondary" onclick="editTask('${task.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteTask('${task.id}')">Delete</button>
                </div>
            </div>
        `;
        tasksContainer.appendChild(card);
    });
}

// Live status toggle
window.updateTaskStatus = function(id, newStatus) {
    tasks = tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);
    saveTasks();
    updateDashboard();
    renderTasks();
};

// Edit selector
window.editTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        openModal(task);
    }
};

// Delete selector
window.deleteTask = function(id) {
    const confirmDelete = confirm('Are you sure you want to delete this task?');
    if (confirmDelete) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        updateDashboard();
        renderTasks();
    }
};

// Clean filter UI inputs
function clearFilters() {
    searchBar.value = '';
    filterStatus.value = '';
    filterPriority.value = '';
    renderTasks();
}

// XSS/HTML Injection blocker utility
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
