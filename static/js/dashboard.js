// Dashboard JavaScript - Complete Functionality

// Initialize AOS
AOS.init({
    duration: 600,
    once: true
});

// Global variables
let tasks = [];
let taskTypes = [];
let currentFilter = 'all';
let searchQuery = '';
let timerInterval = null;
let currentTimerTask = null;
let timerSeconds = 0;

// Theme Management
const themeButtons = {
    light: document.getElementById('lightModeBtn'),
    dark: document.getElementById('darkModeBtn'),
    comfort: document.getElementById('comfortModeBtn')
};

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'comfort';
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    // Remove all theme classes
    document.body.classList.remove('dark-mode', 'comfort-mode');

    // Apply selected theme
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else if (theme === 'comfort') {
        document.body.classList.add('comfort-mode');
    }

    // Update active button
    Object.values(themeButtons).forEach(btn => btn.classList.remove('active'));
    themeButtons[theme].classList.add('active');

    // Save to localStorage
    localStorage.setItem('theme', theme);
}

// Theme button event listeners
themeButtons.light.addEventListener('click', () => applyTheme('light'));
themeButtons.dark.addEventListener('click', () => applyTheme('dark'));
themeButtons.comfort.addEventListener('click', () => applyTheme('comfort'));

// API Functions
async function fetchTasks() {
    try {
        const response = await fetch('/api/tasks');
        tasks = await response.json();
        updateStats();
        renderTasks();
        checkTaskNotifications();
        checkAllTasksCompleted();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        showAlert('Error loading tasks', 'error');
    }
}

async function fetchTaskTypes() {
    try {
        const response = await fetch('/api/task-types');
        taskTypes = await response.json();
        populateTaskTypeSelects();
        renderTaskTypes();
    } catch (error) {
        console.error('Error fetching task types:', error);
    }
}

async function createTask(taskData) {
    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            showAlert('Task created successfully!', 'success');
            fetchTasks();
            return true;
        }
    } catch (error) {
        console.error('Error creating task:', error);
        showAlert('Error creating task', 'error');
    }
    return false;
}

async function updateTask(taskId, taskData) {
    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            showAlert('Task updated successfully!', 'success');
            fetchTasks();
            return true;
        }
    } catch (error) {
        console.error('Error updating task:', error);
        showAlert('Error updating task', 'error');
    }
    return false;
}

async function deleteTask(taskId) {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
        try {
            const response = await fetch(`/api/tasks/${taskId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                showAlert('Task deleted successfully!', 'success');
                fetchTasks();
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            showAlert('Error deleting task', 'error');
        }
    }
}

async function toggleTaskComplete(taskId, completed) {
    await updateTask(taskId, { completed: !completed });
}

// Task Type Management
async function createTaskType(typeData) {
    try {
        const response = await fetch('/api/task-types', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(typeData)
        });

        if (response.ok) {
            showAlert('Task type created successfully!', 'success');
            fetchTaskTypes();
            return true;
        }
    } catch (error) {
        console.error('Error creating task type:', error);
        showAlert('Error creating task type', 'error');
    }
    return false;
}

async function deleteTaskType(typeId) {
    const result = await Swal.fire({
        title: 'Delete Task Type?',
        text: "All tasks with this type will be changed to 'Others'",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
        try {
            const response = await fetch(`/api/task-types/${typeId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (response.ok) {
                showAlert('Task type deleted successfully!', 'success');
                fetchTaskTypes();
                fetchTasks();
            } else {
                showAlert(data.error || 'Cannot delete default task type', 'error');
            }
        } catch (error) {
            console.error('Error deleting task type:', error);
            showAlert('Error deleting task type', 'error');
        }
    }
}

// Render Functions
function renderTasks() {
    const container = document.getElementById('tasksContainer');
    const emptyState = document.getElementById('emptyState');

    let filteredTasks = tasks;

    // Apply search filter
    if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(query) ||
            (task.description && task.description.toLowerCase().includes(query))
        );
    }

    // Apply status filters
    if (currentFilter === 'pending') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    } else if (currentFilter === 'high') {
        filteredTasks = filteredTasks.filter(task => task.priority === 'High');
    }

    if (filteredTasks.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    container.innerHTML = filteredTasks.map(task => {
                const taskType = taskTypes.find(type => type.name === task.task_type) || taskTypes[0];

                // Check if task is overdue
                let isOverdue = false;
                if (!task.completed && task.date && task.time) {
                    const taskDateTime = new Date(`${task.date}T${task.time}`);
                    isOverdue = taskDateTime < new Date();
                }

                return `
            <div class="col-lg-4 col-md-6" data-aos="fade-up">
                <div class="task-card ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}" data-task-id="${task.id}">
                    <div class="task-header">
                        <h5 class="task-title">${escapeHtml(task.title)}</h5>
                        <div class="task-actions">
                            ${!task.completed ? `
                                <button class="task-action-btn" onclick="openTimer(${task.id})" title="Start Timer" style="background: #3b82f6;">
                                    <i class="fas fa-stopwatch"></i>
                                </button>
                            ` : ''}
                            <button class="task-action-btn btn-complete" onclick="toggleTaskComplete(${task.id}, ${task.completed})" title="${task.completed ? 'Mark as Pending' : 'Mark as Complete'}">
                                <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                            </button>
                            <button class="task-action-btn btn-edit" onclick="openEditModal(${task.id})" title="Edit Task">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="task-action-btn btn-delete" onclick="deleteTask(${task.id})" title="Delete Task">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    
                    ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
                    
                    <div class="task-meta">
                        ${isOverdue ? `
                            <span class="task-badge badge-overdue">
                                <i class="fas fa-exclamation-triangle"></i>
                                OVERDUE
                            </span>
                        ` : ''}
                        
                        <span class="task-badge badge-type" style="background-color: ${taskType.color}">
                            <i class="fas ${taskType.icon}"></i>
                            ${task.task_type}
                        </span>
                        
                        <span class="task-badge badge-priority-${task.priority.toLowerCase()}">
                            <i class="fas fa-flag"></i>
                            ${task.priority}
                        </span>
                        
                        ${task.date ? `
                            <span class="task-badge badge-date">
                                <i class="far fa-calendar"></i>
                                ${task.date}
                            </span>
                        ` : ''}
                        
                        ${task.time ? `
                            <span class="task-badge badge-time">
                                <i class="far fa-clock"></i>
                                ${task.time}
                            </span>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderTaskTypes() {
    const container = document.getElementById('taskTypesList');
    
    container.innerHTML = taskTypes.map(type => `
        <div class="task-type-item">
            <div class="type-info">
                <div class="type-color-box" style="background-color: ${type.color}">
                    <i class="fas ${type.icon}"></i>
                </div>
                <div class="type-details">
                    <h6>${type.name}</h6>
                    <small>${type.is_default ? 'Default Type' : 'Custom Type'}</small>
                </div>
            </div>
            <div class="type-actions">
                <button class="btn btn-sm btn-info" onclick="openEditTypeModal(${type.id})" title="Edit Type">
                    <i class="fas fa-edit"></i>
                </button>
                ${!type.is_default ? `
                    <button class="btn btn-sm btn-danger" onclick="deleteTaskType(${type.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function populateTaskTypeSelects() {
    const selects = ['taskType', 'editTaskType'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        select.innerHTML = taskTypes.map(type => 
            `<option value="${type.name}">${type.name}</option>`
        ).join('');
    });
}

// Update Stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('progressPercentage').textContent = progress + '%';
}

// Modal Functions
function openEditModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTaskTitle').value = task.title;
    document.getElementById('editTaskDescription').value = task.description || '';
    document.getElementById('editTaskType').value = task.task_type;
    document.getElementById('editTaskPriority').value = task.priority;
    document.getElementById('editTaskDate').value = task.date || '';
    document.getElementById('editTaskTime').value = task.time || '';
    
    const modal = new bootstrap.Modal(document.getElementById('editTaskModal'));
    modal.show();
}

// Form Submissions
document.getElementById('saveTaskBtn').addEventListener('click', async () => {
    const title = document.getElementById('taskTitle').value.trim();
    
    if (!title) {
        showAlert('Please enter a task title', 'warning');
        return;
    }
    
    const taskData = {
        title: title,
        description: document.getElementById('taskDescription').value.trim(),
        task_type: document.getElementById('taskType').value,
        priority: document.getElementById('taskPriority').value,
        date: document.getElementById('taskDate').value,
        time: document.getElementById('taskTime').value
    };
    
    const success = await createTask(taskData);
    
    if (success) {
        document.getElementById('addTaskForm').reset();
        bootstrap.Modal.getInstance(document.getElementById('addTaskModal')).hide();
    }
});

document.getElementById('updateTaskBtn').addEventListener('click', async () => {
    const taskId = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTaskTitle').value.trim();
    
    if (!title) {
        showAlert('Please enter a task title', 'warning');
        return;
    }
    
    const taskData = {
        title: title,
        description: document.getElementById('editTaskDescription').value.trim(),
        task_type: document.getElementById('editTaskType').value,
        priority: document.getElementById('editTaskPriority').value,
        date: document.getElementById('editTaskDate').value,
        time: document.getElementById('editTaskTime').value
    };
    
    const success = await updateTask(taskId, taskData);
    
    if (success) {
        bootstrap.Modal.getInstance(document.getElementById('editTaskModal')).hide();
    }
});

document.getElementById('addTypeBtn').addEventListener('click', async () => {
    const name = document.getElementById('newTypeName').value.trim();
    
    if (!name) {
        showAlert('Please enter a type name', 'warning');
        return;
    }
    
    const typeData = {
        name: name,
        color: document.getElementById('newTypeColor').value,
        icon: document.getElementById('newTypeIcon').value
    };
    
    const success = await createTaskType(typeData);
    
    if (success) {
        document.getElementById('newTypeName').value = '';
        document.getElementById('newTypeColor').value = '#6c757d';
        document.getElementById('newTypeIcon').value = 'fa-circle';
    }
});

// Filter Buttons
document.querySelectorAll('.btn-filter').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Search Input
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTasks();
    });
    
    // Clear search on Escape key
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchInput.value = '';
            searchQuery = '';
            renderTasks();
        }
    });
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAlert(message, type = 'success') {
    const icon = type === 'success' ? 'success' : type === 'error' ? 'error' : 'warning';
    
    Swal.fire({
        icon: icon,
        title: message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
    });
}

// Check for overdue and upcoming tasks
function checkTaskNotifications() {
    const now = new Date();
    const upcomingSoon = [];
    const overdue = [];
    
    tasks.forEach(task => {
        if (!task.completed && task.date && task.time) {
            const taskDateTime = new Date(`${task.date}T${task.time}`);
            const timeDiff = taskDateTime - now;
            const hoursDiff = timeDiff / (1000 * 60 * 60);
            
            if (timeDiff < 0) {
                overdue.push(task);
            } else if (hoursDiff <= 2 && hoursDiff > 0) {
                upcomingSoon.push(task);
            }
        }
    });
    
    // Show notifications for upcoming tasks
    if (upcomingSoon.length > 0 && !sessionStorage.getItem('notificationShown')) {
        const taskTitles = upcomingSoon.map(t => t.title).join(', ');
        showAlert(`You have ${upcomingSoon.length} task(s) due soon: ${taskTitles}`, 'warning');
        sessionStorage.setItem('notificationShown', 'true');
        setTimeout(() => sessionStorage.removeItem('notificationShown'), 600000); // Reset after 10 min
    }
}

// Export tasks to CSV
function exportToCSV() {
    if (tasks.length === 0) {
        showAlert('No tasks to export', 'warning');
        return;
    }
    
    let csv = 'Title,Description,Type,Priority,Date,Time,Status\n';
    
    tasks.forEach(task => {
        const row = [
            `"${task.title}"`,
            `"${task.description || ''}"`,
            task.task_type,
            task.priority,
            task.date || '',
            task.time || '',
            task.completed ? 'Completed' : 'Pending'
        ].join(',');
        csv += row + '\n';
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showAlert('Tasks exported successfully!', 'success');
}

// Print tasks
function printTasks() {
    if (tasks.length === 0) {
        showAlert('No tasks to print', 'warning');
        return;
    }
    
    const printWindow = window.open('', '', 'height=600,width=800');
    
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>My Tasks</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #6366f1; border-bottom: 3px solid #6366f1; padding-bottom: 10px; }
                .task { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
                .task-title { font-size: 1.2em; font-weight: bold; margin-bottom: 5px; }
                .task-meta { color: #666; font-size: 0.9em; }
                .completed { text-decoration: line-through; opacity: 0.6; }
                .high { border-left: 4px solid #ef4444; }
                .medium { border-left: 4px solid #f59e0b; }
                .low { border-left: 4px solid #10b981; }
            </style>
        </head>
        <body>
            <h1>My Tasks (${new Date().toLocaleDateString()})</h1>
            ${tasks.map(task => `
                <div class="task ${task.priority.toLowerCase()} ${task.completed ? 'completed' : ''}">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ''}
                    <div class="task-meta">
                        Type: ${task.task_type} | Priority: ${task.priority}
                        ${task.date ? ` | Date: ${task.date}` : ''}
                        ${task.time ? ` | Time: ${task.time}` : ''}
                        | Status: ${task.completed ? 'Completed' : 'Pending'}
                    </div>
                </div>
            `).join('')}
        </body>
        </html>
    `;
    
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
}

// Backup data
function downloadBackup() {
    const backup = {
        tasks: tasks,
        taskTypes: taskTypes.filter(t => !t.is_default),
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showAlert('Backup downloaded successfully!', 'success');
}

// Restore backup
async function restoreBackup() {
    const fileInput = document.getElementById('backupFileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        showAlert('Please select a backup file', 'warning');
        return;
    }
    
    const result = await Swal.fire({
        title: 'Restore Backup?',
        text: 'This will replace all current tasks and custom types!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f59e0b',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, restore it!'
    });
    
    if (!result.isConfirmed) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const backup = JSON.parse(e.target.result);
            
            // Restore custom task types
            for (const type of backup.taskTypes) {
                await createTaskType(type);
            }
            
            // Restore tasks
            for (const task of backup.tasks) {
                await createTask(task);
            }
            
            showAlert('Backup restored successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('backupModal')).hide();
            fileInput.value = '';
        } catch (error) {
            console.error('Error restoring backup:', error);
            showAlert('Invalid backup file', 'error');
        }
    };
    reader.readAsText(file);
}

// Task Templates
const taskTemplates = [
    {
        title: 'Morning Exercise',
        description: '30 minutes of cardio and stretching',
        task_type: 'Health',
        priority: 'High'
    },
    {
        title: 'Team Meeting',
        description: 'Weekly sync with team members',
        task_type: 'Work',
        priority: 'High'
    },
    {
        title: 'Grocery Shopping',
        description: 'Buy weekly groceries',
        task_type: 'Shopping',
        priority: 'Medium'
    },
    {
        title: 'Read a Book',
        description: 'Read for 30 minutes',
        task_type: 'Personal',
        priority: 'Low'
    },
    {
        title: 'Study Session',
        description: 'Review course materials',
        task_type: 'Study',
        priority: 'High'
    },
    {
        title: 'Pay Bills',
        description: 'Pay monthly bills',
        task_type: 'Finance',
        priority: 'High'
    }
];

function loadTemplates() {
    const container = document.getElementById('templatesContainer');
    container.innerHTML = taskTemplates.map((template, index) => `
        <div class="col-md-6">
            <div class="template-card" onclick="useTemplate(${index})">
                <h6><i class="fas fa-copy me-2"></i>${template.title}</h6>
                <p>${template.description}</p>
                <small class="text-muted">${template.task_type} • ${template.priority} Priority</small>
            </div>
        </div>
    `).join('');
}

async function useTemplate(index) {
    const template = taskTemplates[index];
    const success = await createTask(template);
    if (success) {
        bootstrap.Modal.getInstance(document.getElementById('templatesModal')).hide();
    }
}

// Timer Functions
function openTimer(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    currentTimerTask = task;
    timerSeconds = 0;
    document.getElementById('timerTaskTitle').textContent = task.title;
    document.getElementById('timerDisplay').textContent = '00:00:00';
    document.getElementById('startTimerBtn').style.display = 'inline-block';
    document.getElementById('pauseTimerBtn').style.display = 'none';
    
    const modal = new bootstrap.Modal(document.getElementById('timerModal'));
    modal.show();
}

function startTimer() {
    if (timerInterval) return;
    
    document.getElementById('startTimerBtn').style.display = 'none';
    document.getElementById('pauseTimerBtn').style.display = 'inline-block';
    
    timerInterval = setInterval(() => {
        timerSeconds++;
        updateTimerDisplay();
    }, 1000);
}

function pauseTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    document.getElementById('startTimerBtn').style.display = 'inline-block';
    document.getElementById('pauseTimerBtn').style.display = 'none';
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (timerSeconds > 0) {
        const minutes = Math.floor(timerSeconds / 60);
        showAlert(`Timer stopped. Total time: ${minutes} minutes`, 'info');
    }
    timerSeconds = 0;
    currentTimerTask = null;
}

function updateTimerDisplay() {
    const hours = Math.floor(timerSeconds / 3600);
    const minutes = Math.floor((timerSeconds % 3600) / 60);
    const seconds = timerSeconds % 60;
    
    const display = [hours, minutes, seconds]
        .map(val => val.toString().padStart(2, '0'))
        .join(':');
    
    document.getElementById('timerDisplay').textContent = display;
}

// Edit Task Type
function openEditTypeModal(typeId) {
    const type = taskTypes.find(t => t.id === typeId);
    if (!type) return;
    
    document.getElementById('editTypeId').value = type.id;
    document.getElementById('editTypeName').value = type.name;
    document.getElementById('editTypeColor').value = type.color;
    document.getElementById('editTypeIcon').value = type.icon;
    
    const modal = new bootstrap.Modal(document.getElementById('editTypeModal'));
    modal.show();
}

async function updateTaskType() {
    const typeId = document.getElementById('editTypeId').value;
    const name = document.getElementById('editTypeName').value.trim();
    const color = document.getElementById('editTypeColor').value;
    const icon = document.getElementById('editTypeIcon').value;
    
    if (!name) {
        showAlert('Please enter a type name', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`/api/task-types/${typeId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, color, icon })
        });
        
        if (response.ok) {
            showAlert('Task type updated successfully!', 'success');
            fetchTaskTypes();
            fetchTasks();
            bootstrap.Modal.getInstance(document.getElementById('editTypeModal')).hide();
        }
    } catch (error) {
        console.error('Error updating task type:', error);
        showAlert('Error updating task type', 'error');
    }
}

// Celebration when all tasks completed
function checkAllTasksCompleted() {
    if (tasks.length > 0 && tasks.every(t => t.completed)) {
        Swal.fire({
            title: '🎉 Congratulations! 🎉',
            html: '<p style="font-size: 1.2rem;">You completed all your tasks!</p><p>Amazing work! 🌟</p>',
            icon: 'success',
            confirmButtonText: 'Awesome!',
            confirmButtonColor: '#10b981',
            backdrop: `
                rgba(99, 102, 241, 0.4)
                url("https://i.gifer.com/origin/8f/8f8b5dce6b05add0fa9fcc1f00b51d4e.gif")
                left top
                no-repeat
            `
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    fetchTaskTypes();
    fetchTasks();
    loadTemplates();
    
    // Check notifications every 5 minutes
    setInterval(checkTaskNotifications, 300000);
});