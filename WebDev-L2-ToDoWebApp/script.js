
// ==========================================
// TASKFLOW - MAKE EVERY DAY COUNT
// Oasis Infobyte Web Development Internship
// Level 2 - Task 3
// ==========================================

// 1. GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const currentDate = document.getElementById("currentDate");
const progressFill = document.getElementById("progressFill");
const progressPercentage = document.getElementById("progressPercentage");
const progressMessage = document.getElementById("progressMessage");

const filterButtons = document.querySelectorAll(".filter-btn");

const STORAGE_KEY = "taskflowTasks";

let tasks = [];
let currentFilter = "all";
let editingTaskId = null;


// 2. LOAD TASKS FROM LOCAL STORAGE

function loadTasks() {
    try {
        const savedTasks = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (!Array.isArray(savedTasks)) {
            tasks = [];
            return;
        }

        tasks = savedTasks
            .filter(task =>
                task &&
                (typeof task.id === "string" ||
                 typeof task.id === "number") &&
                typeof task.text === "string" &&
                typeof task.completed === "boolean"
            )
            .map(task => ({
                id: task.id,
                text: task.text,
                category: task.category || "Personal",
                priority: task.priority || "Medium",
                dueDate: task.dueDate || "",
                completed: task.completed
            }));

    } catch (error) {
        console.error("Unable to load tasks:", error);
        tasks = [];
    }
}


// 3. SAVE TASKS

function saveTasks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );
        return true;

    } catch (error) {
        console.error("Unable to save tasks:", error);
        alert("Unable to save tasks. Check your browser storage.");
        return false;
    }
}


// 4. DISPLAY TODAY'S DATE

function displayCurrentDate() {
    currentDate.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}


// 5. GET TODAY'S DATE

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 6. VALIDATE DATE

function isValidDate(dateString) {
    if (!dateString) return true;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}


// 7. FORMAT DATE

function formatDate(dateString) {
    if (!dateString) {
        return "No date";
    }

    if (!isValidDate(dateString)) {
        return "Invalid date";
    }

    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString(
        "en-US",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


// 8. UPDATE STATISTICS AND PROGRESS

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

    progressPercentage.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;

    if (total === 0) {
        progressMessage.textContent =
            "Start with one task. You've got this!";

    } else if (percentage === 100) {
        progressMessage.textContent =
            "Amazing! You've completed everything. You're unstoppable! 🎉";

    } else if (percentage >= 70) {
        progressMessage.textContent =
            "You're almost there! Keep that amazing momentum going! 🔥";

    } else if (percentage >= 30) {
        progressMessage.textContent =
            "Great progress! Keep going, you're doing brilliantly! 💪";

    } else {
        progressMessage.textContent =
            "Every completed task is a little victory. Keep going! ✨";
    }
}


// 9. CREATE TASK TABLE ROW

function createTaskRow(task) {
    const row = document.createElement("tr");

    if (task.completed) {
        row.classList.add("completed-row");
    }

    // Task name and checkbox

    const nameCell = document.createElement("td");
    nameCell.className = "task-name-cell";

    const nameWrap = document.createElement("div");
    nameWrap.className = "task-name-wrap";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
        "aria-label",
        "Mark task as completed"
    );

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });

    const name = document.createElement("span");
    name.textContent = task.text;

    nameWrap.append(checkbox, name);
    nameCell.appendChild(nameWrap);


    // Category

    const categoryCell = document.createElement("td");

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "category-badge";
    categoryBadge.textContent = task.category;

    categoryCell.appendChild(categoryBadge);


    // Priority

    const priorityCell = document.createElement("td");

    const priorityBadge = document.createElement("span");

    const priorityClass = {
        High: "priority-high",
        Medium: "priority-medium",
        Low: "priority-low"
    };

    priorityBadge.className =
        `priority-badge ${priorityClass[task.priority] || "priority-medium"}`;

    priorityBadge.textContent = task.priority;

    priorityCell.appendChild(priorityBadge);


    // Due date

    const dateCell = document.createElement("td");

    dateCell.textContent = formatDate(task.dueDate);

    if (
        task.dueDate &&
        isValidDate(task.dueDate) &&
        task.dueDate < getTodayDate() &&
        !task.completed
    ) {
        dateCell.classList.add("overdue-date");
        dateCell.textContent += " (Overdue)";
    }


    // Status

    const statusCell = document.createElement("td");

    const statusBadge = document.createElement("span");

    statusBadge.className = task.completed
        ? "status-badge status-completed"
        : "status-badge status-pending";

    statusBadge.textContent = task.completed
        ? "Completed"
        : "Pending";

    statusCell.appendChild(statusBadge);


    // Action buttons

    const actionCell = document.createElement("td");

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "task-action edit-button";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
        editTask(task.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "task-action delete-button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);
    actionCell.appendChild(actions);


    row.append(
        nameCell,
        categoryCell,
        priorityCell,
        dateCell,
        statusCell,
        actionCell
    );

    return row;
}


// 10. DISPLAY TASKS

function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(task => {
        taskList.appendChild(createTaskRow(task));
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "flex" : "none";

    updateStatistics();
}


// 11. RESET FORM

function resetTaskForm() {
    taskForm.reset();

    taskPriority.value = "Medium";
    editingTaskId = null;

    const submitButton = taskForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.textContent = "+ Add My Task";
    }
}


// 12. ADD AND UPDATE TASKS

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();
    const category = taskCategory.value;
    const priority = taskPriority.value;
    const dueDate = taskDueDate.value;

    if (!text) {
        alert("Please enter a task name.");
        taskInput.focus();
        return;
    }

    if (!isValidDate(dueDate)) {
        alert("Please select a valid due date.");
        taskDueDate.focus();
        return;
    }

    if (
        !["Personal", "Work", "Study", "Health", "Other"].includes(category) ||
        !["High", "Medium", "Low"].includes(priority)
    ) {
        alert("Please select valid task options.");
        return;
    }

    // Update existing task

    if (editingTaskId !== null) {
        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (!task) {
            resetTaskForm();
            return;
        }

        const previousTasks = JSON.stringify(tasks);

        task.text = text;
        task.category = category;
        task.priority = priority;
        task.dueDate = dueDate;

        if (!saveTasks()) {
            tasks = JSON.parse(previousTasks);
            return;
        }

        resetTaskForm();

    } else {

        // Create new task

        const newTask = {
            id: Date.now() + Math.random(),
            text: text,
            category: category,
            priority: priority,
            dueDate: dueDate,
            completed: false
        };

        tasks.push(newTask);

        if (!saveTasks()) {
            tasks.pop();
            return;
        }

        resetTaskForm();
    }

    currentFilter = "all";

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );
    });

    displayTasks();
    taskInput.focus();
});


// 13. TOGGLE TASK COMPLETION

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    if (!saveTasks()) {
        task.completed = !task.completed;
        return;
    }

    displayTasks();
}


// 14. EDIT TASK

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingTaskId = id;

    taskInput.value = task.text;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDueDate.value = task.dueDate;

    const submitButton = taskForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.textContent = "Update Task";
    }

    taskInput.focus();

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// 15. DELETE TASK

function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    const previousTasks = tasks;

    tasks = tasks.filter(task => task.id !== id);

    if (!saveTasks()) {
        tasks = previousTasks;
        return;
    }

    if (editingTaskId === id) {
        resetTaskForm();
    }

    displayTasks();
}


// 16. FILTER TASKS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(filterButton => {
            filterButton.classList.toggle(
                "active",
                filterButton === button
            );
        });

        displayTasks();
    });

});


// 17. INITIALIZE APPLICATION

loadTasks();

displayCurrentDate();

displayTasks();
