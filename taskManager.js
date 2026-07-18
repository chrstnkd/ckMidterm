// Load tasks from localStorage on startup
document.addEventListener('DOMContentLoaded', updateTaskUI);

window.addSecurityTask = function(name, description, date) {
    const tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    
    // Create a specific, professional security task
    const newTask = {
        id: Date.now(),
        name: `Secure: ${name}`, // Contextual naming
        description: description,
        date: date,
        completed: false
    };
    tasks.push(newTask);
    localStorage.setItem('securityTasks', JSON.stringify(tasks)); 
    // Refresh the UI to show the new task
    logActivity(`Added task: ${name}`);
    updateTaskUI();
    
    alert(`Added "${newTask.name}" to your Action Item Manager.`);


};

// Add Delete function
window.deleteTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    tasks = tasks.filter(t => t.id !== id);
    localStorage.setItem('securityTasks', JSON.stringify(tasks));
    updateTaskUI();
};

// Edit function
window.editTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    const task = tasks.find(t => t.id === id);
    
    if (task) {
        // Prompt for new name
        const newName = prompt("Edit Task Name:", task.name);
        // Prompt for new description
        const newDescription = prompt("Edit Description:", task.description || "");
        
        // Update only if the user didn't cancel
        if (newName !== null) {
            task.name = newName;
        }
        if (newDescription !== null) {
            task.description = newDescription;
        }
        
        localStorage.setItem('securityTasks', JSON.stringify(tasks));
        updateTaskUI();
    }
};

function updateTaskUI() {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    const tableBody = document.querySelector('#taskTableBody');
    const filterValue = document.querySelector('#filterStatus').value;
    const sortValue = document.querySelector('#sortTasks').value;
    
    tableBody.innerHTML = '';

    // 1. Filtering
    if (filterValue === 'pending') {
        tasks = tasks.filter(t => !t.completed);
    } else if (filterValue === 'completed') {
        tasks = tasks.filter(t => t.completed);
    }

    // 2. Sorting
    tasks.sort((a, b) => {
        if (sortValue === 'name') return a.name.localeCompare(b.name);
        return new Date(a.date) - new Date(b.date); // Sort by date
    });

    // 3. Render and Count
    let pending = 0;
    let completed = 0;

    tasks.forEach(task => {
        if (task.completed) completed++; else pending++;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${task.name}</strong><br><small>${task.description || ''}</small></td>
            <td>${task.date}</td>
            <td><span class="badge ${task.completed ? 'bg-success' : 'bg-warning'}">${task.completed ? 'Done' : 'Pending'}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-success" onclick="toggleTask(${task.id})"><i class="bi bi-check-lg"></i></button>
                <button class="btn btn-sm btn-outline-primary" onclick="editTask(${task.id})"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})"><i class="bi bi-trash"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // Update Summary
    document.querySelector('#totalTasks').textContent = tasks.length;
    document.querySelector('#pendingTasks').textContent = pending;
    document.querySelector('#completedTasks').textContent = completed;

    renderChart();

    updateActivityFeed();
}
const taskForm = document.querySelector('#taskForm');
taskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const taskName = document.querySelector('#taskName').value;
    const taskDate = document.querySelector('#taskDate').value;
    
    const tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    tasks.push({ id: Date.now(), name: taskName, date: taskDate, completed: false });
    
    localStorage.setItem('securityTasks', JSON.stringify(tasks));
    taskForm.reset();
    updateTaskUI();
});
// This function bridges the scanner to the task list

window.toggleTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    const task = tasks.find(t => t.id == id);

    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    localStorage.setItem('securityTasks', JSON.stringify(tasks));
    logActivity(`Toggled task: ${task.name}`);
    updateTaskUI();
}
function renderChart() {
    const tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    const pending = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;

    const ctx = document.querySelector('#taskChart').getContext('2d');
    
    // Destroy previous instance if it exists to prevent overlap
    if (window.myTaskChart) window.myTaskChart.destroy();

    window.myTaskChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Pending', 'Completed'],
            datasets: [{
                data: [pending, completed],
                backgroundColor: ['#ffc107', '#198754'] // Bootstrap warning and success colors
            }]
        }
    });
}
// Helper to log activities
function logActivity(message) {
    const logs = JSON.parse(localStorage.getItem('activityLogs') || '[]');
    const newLog = {
        timestamp: new Date().toLocaleTimeString(),
        message: message
    };
    // Keep only the last 5 activities
    logs.unshift(newLog); 
    localStorage.setItem('activityLogs', JSON.stringify(logs.slice(0, 5)));
}
function updateActivityFeed() {
    const activityList = document.querySelector('#activityList');
    
    // Only proceed if the element actually exists on the current page
    if (activityList) {
        const logs = JSON.parse(localStorage.getItem('activityLogs') || '[]');
        activityList.innerHTML = logs.map(log => `
            <li class="list-group-item small">
                <span class="text-muted">${log.timestamp}</span> - ${log.message}
            </li>
        `).join('');
    }
}