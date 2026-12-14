
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("category");
const priorityInput = document.getElementById("priority");
const deadlineInput = document.getElementById("deadline");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editingId = null;
let currentView = "all";

// Display current date
document.getElementById("currentDate").textContent =
    new Date().toDateString();

// Set today's date as default
deadlineInput.value = new Date().toISOString().split("T")[0];

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add or update a task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    if (editingId !== null) {
        const task = tasks.find(t => t.id === editingId);

        task.title = title;
        task.category = categoryInput.value;
        task.priority = priorityInput.value;
        task.deadline = deadlineInput.value;

        editingId = null;
        document.getElementById("submitButton").textContent = "+ Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            category: categoryInput.value,
            priority: priorityInput.value,
            deadline: deadlineInput.value,
            status: "pending"
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskForm.reset();
    deadlineInput.value = new Date().toISOString().split("T")[0];

    renderTasks();
});

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase()
            .includes(searchInput.value.toLowerCase());

        const matchesStatus =
            statusFilter.value === "all" ||
            task.status === statusFilter.value;

        const matchesView =
            currentView === "all" ||
            (currentView === "completed" && task.status === "completed") ||
            (currentView === "important" && task.priority === "High") ||
            (currentView === "today" &&
                task.deadline === new Date().toISOString().split("T")[0]) ||
            (currentView === "upcoming" &&
                task.deadline > new Date().toISOString().split("T")[0]);

        return matchesSearch && matchesStatus && matchesView;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks found. Add your first task!</p>';
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");

        card.className = "task-card";

        if (task.status === "completed") {
            card.classList.add("complete");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        if (task.status === "completed") {
            heading.classList.add("completed-title");
        }

        const details = document.createElement("p");
        details.textContent =
            `${task.category} | ${task.priority} Priority | Due: ${task.deadline} | ${task.status}`;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const statusButton = document.createElement("button");
        statusButton.textContent =
            task.status === "completed" ? "Undo" :
            task.status === "progress" ? "Complete" : "Start";

        statusButton.addEventListener("click", () => {
            if (task.status === "pending") {
                task.status = "progress";
            } else if (task.status === "progress") {
                task.status = "completed";
            } else {
                task.status = "pending";
            }

            saveTasks();
            renderTasks();
        });

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            taskInput.value = task.title;
            categoryInput.value = task.category;
            priorityInput.value = task.priority;
            deadlineInput.value = task.deadline;

            editingId = task.id;

            document.getElementById("submitButton").textContent =
                "Update Task";

            taskInput.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        actions.append(statusButton, editButton, deleteButton);
        info.append(heading, details);
        card.append(info, actions);

        taskList.appendChild(card);
    });

    updateStats();
}

// Dashboard statistics
function updateStats() {
    const today = new Date().toISOString().split("T")[0];

    const completed = tasks.filter(t => t.status === "completed").length;
    const pending = tasks.filter(t => t.status !== "completed").length;
    const overdue = tasks.filter(t =>
        t.status !== "completed" && t.deadline < today
    ).length;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("overdueTasks").textContent = overdue;
}

// Search tasks
searchInput.addEventListener("input", renderTasks);

// Filter tasks
statusFilter.addEventListener("change", renderTasks);

// Sidebar navigation
document.querySelectorAll(".sidebar nav a").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        document.querySelectorAll(".sidebar nav a")
            .forEach(a => a.classList.remove("active"));

        this.classList.add("active");

        currentView = this.dataset.filter;
        renderTasks();
    });
});

// Initial rendering
renderTasks();
