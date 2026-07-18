// Load tasks from localStorage on startup
document.addEventListener('DOMContentLoaded', updateTaskUI);

window.addSecurityTask = function(name, description, date) {
    const tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    //getting from local storage and converting back to js array
    
    // Create task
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

// Delete function
window.deleteTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    // Create a new list and skip the one that matches the ID
    let remainingTasks = [];
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id !== id) {
            remainingTasks.push(tasks[i]);
        }
    }
    localStorage.setItem('securityTasks', JSON.stringify(remainingTasks));
    updateTaskUI();
};

// Edit function
window.editTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    // Find the task in the list
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            const newName = prompt("Edit Task Name:", tasks[i].name);
            const newDescription = prompt("Edit Description:", tasks[i].description || "");
            
            if (newName !== null) tasks[i].name = newName;
            if (newDescription !== null) tasks[i].description = newDescription;
            
            break; // Stop looking once found
        }
    }
    localStorage.setItem('securityTasks', JSON.stringify(tasks));
    updateTaskUI();
};

function updateTaskUI() {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    const tableBody = document.querySelector('#taskTableBody');
    const filterValue = document.querySelector('#filterStatus').value;
    const sortValue = document.querySelector('#sortTasks').value;
    
    tableBody.innerHTML = ''; 

    // 1. Filtering
    let filteredTasks = [];
    for (let i = 0; i < tasks.length; i++) {
        const isPending = tasks[i].completed === false;
        const isCompleted = tasks[i].completed === true;

        if (filterValue === 'all') {
            filteredTasks.push(tasks[i]);
        } else if (filterValue === 'pending' && isPending) {
            filteredTasks.push(tasks[i]);
        } else if (filterValue === 'completed' && isCompleted) {
            filteredTasks.push(tasks[i]);
        }
    }
    tasks = filteredTasks;

    // 2. Sorting
    tasks.sort(function(a, b) {
        if (sortValue === 'name') {
            return a.name.localeCompare(b.name);
        } else {
            let dateA = new Date(a.date);
            let dateB = new Date(b.date);
            return dateA - dateB;
        }
    });

    // 3. Render and Count
    let pending = 0;
    let completed = 0;

    for (let i = 0; i < tasks.length; i++) {
        let task = tasks[i];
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
    }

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

// Toggle function using standard loop
window.toggleTask = function(id) {
    let tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    let taskName = "";

    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            tasks[i].completed = !tasks[i].completed; // Flip the status
            taskName = tasks[i].name;
            break;
        }
    }
    
    localStorage.setItem('securityTasks', JSON.stringify(tasks));
    logActivity(`Toggled task: ${taskName}`);
    updateTaskUI();
}

function renderChart() {
    const tasks = JSON.parse(localStorage.getItem('securityTasks') || '[]');
    let pending = 0;
    let completed = 0;
    
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].completed) completed++; else pending++;
    }

    const ctx = document.querySelector('#taskChart').getContext('2d');
    // to make 2-dimensional chart, bridge between html and js chart.js lib. 
    if (window.myTaskChart) window.myTaskChart.destroy();

    window.myTaskChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Pending', 'Completed'],
            datasets: [{
                data: [pending, completed],
                backgroundColor: ['#ffc107', '#198754']
            }]
        }
    });
}

function logActivity(message) {
    const logs = JSON.parse(localStorage.getItem('activityLogs') || '[]');
    const newLog = {
        timestamp: new Date().toLocaleTimeString(),
        message: message
    };
    logs.unshift(newLog); 
    localStorage.setItem('activityLogs', JSON.stringify(logs.slice(0, 5)));
}

function updateActivityFeed() {
    const activityList = document.querySelector('#activityList');
    if (activityList) {
        const logs = JSON.parse(localStorage.getItem('activityLogs') || '[]');
        let htmlContent = "";
        for (let i = 0; i < logs.length; i++) {
            htmlContent += `<li class="list-group-item small"><span class="text-muted">${logs[i].timestamp}</span> - ${logs[i].message}</li>`;
        }
        activityList.innerHTML = htmlContent;
    }
}