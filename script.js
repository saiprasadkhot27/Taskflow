
/* =========================================
   TASKFLOW - WEEK 2
   Add, Move & Delete Tasks with JavaScript
========================================= */

// 1. SELECT HTML ELEMENTS

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskStatus = document.getElementById("taskStatus");
const taskDate = document.getElementById("taskDate");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formHeading = document.getElementById("formHeading");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const themeToggle = document.getElementById("themeToggle");

const board = document.querySelector(".kanban-board");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");

const dateElement = document.getElementById("currentDate");


// 2. APPLICATION DATA

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("taskflowTasks")
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    console.error("Unable to load saved tasks:", error);
}

let editingTaskId = null;

const statusOrder = ["todo", "progress", "done"];

const statusLabels = {
    todo: "To Do",
    progress: "In Progress",
    done: "Completed"
};


// 3. SAVE TASKS TO LOCAL STORAGE

function saveTasks() {
    localStorage.setItem(
        "taskflowTasks",
        JSON.stringify(tasks)
    );
}


// 4. DISPLAY CURRENT DATE

function displayDate() {
    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


// 5. GENERATE UNIQUE TASK ID

function generateTaskId() {
    return Date.now().toString() +
        Math.random().toString(36).slice(2, 8);
}


// 6. RESET FORM

function resetForm() {
    editingTaskId = null;

    formHeading.textContent = "Create a New Task";

    submitBtn.textContent = "+ Add Task";

    cancelEditBtn.hidden = true;
}


// 7. ADD AND UPDATE TASKS

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    const priority = taskPriority.value;

    const status = taskStatus.value;

    const date = taskDate.value;

    if (!title) {
        alert("Please enter a task title.");
        taskTitle.focus();
        return;
    }

    if (!statusOrder.includes(status)) {
        alert("Please select a valid task status.");
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (!task) return;

        task.title = title;
        task.description = description;
        task.priority = priority;
        task.status = status;
        task.date = date;

    } else {

        const newTask = {
            id: generateTaskId(),
            title: title,
            description: description,
            priority: priority,
            status: status,
            date: date,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
    }

    saveTasks();

    render();

    taskForm.reset();

    resetForm();

});


// 8. CANCEL EDIT

cancelEditBtn.addEventListener("click", function () {

    taskForm.reset();

    resetForm();

});


// 9. CREATE TASK CARD

function createTaskCard(task) {

    const card = document.createElement("article");

    card.className = "task-card";

    // Task title

    const title = document.createElement("h3");

    title.textContent = task.title;

    card.appendChild(title);


    // Task description

    if (task.description) {

        const description = document.createElement("p");

        description.textContent = task.description;

        card.appendChild(description);

    }


    // Priority label

    const priority = document.createElement("span");

    priority.className = "priority " + task.priority;

    priority.textContent =
        task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1) +
        " Priority";

    card.appendChild(priority);


    // Due date

    if (task.date) {

        const dateElement = document.createElement("div");

        dateElement.className = "task-date";

        const dueDate = new Date(task.date + "T00:00:00");

        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const formattedDate = dueDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        if (task.status !== "done" && dueDate < today) {

            dateElement.textContent = "⚠️ Overdue: " + formattedDate;

            dateElement.style.color = "var(--high)";

        } else {

            dateElement.textContent = "📅 Due: " + formattedDate;

        }

        card.appendChild(dateElement);

    }


    // Task action buttons

    const actions = document.createElement("div");

    actions.className = "task-actions";


    // Edit button

    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.textContent = "✏️ Edit";

    editButton.dataset.action = "edit";

    editButton.dataset.id = task.id;

    actions.appendChild(editButton);


    // Move backward button

    const currentIndex = statusOrder.indexOf(task.status);

    if (currentIndex > 0) {

        const previousButton = document.createElement("button");

        previousButton.type = "button";

        previousButton.textContent =
            "← " + statusLabels[statusOrder[currentIndex - 1]];

        previousButton.dataset.action = "previous";

        previousButton.dataset.id = task.id;

        actions.appendChild(previousButton);

    }


    // Move forward button

    if (currentIndex < statusOrder.length - 1) {

        const nextButton = document.createElement("button");

        nextButton.type = "button";

        nextButton.textContent =
            statusLabels[statusOrder[currentIndex + 1]] + " →";

        nextButton.dataset.action = "next";

        nextButton.dataset.id = task.id;

        actions.appendChild(nextButton);

    }


    // Delete button

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.textContent = "🗑 Delete";

    deleteButton.className = "delete-btn";

    deleteButton.dataset.action = "delete";

    deleteButton.dataset.id = task.id;

    actions.appendChild(deleteButton);


    card.appendChild(actions);

    return card;

}


// 10. RENDER FUNCTION

function render() {

    // Clear all columns

    todoList.innerHTML = "";

    progressList.innerHTML = "";

    doneList.innerHTML = "";


    // Search and priority filter

    const searchText = searchInput.value.trim().toLowerCase();

    const selectedPriority = priorityFilter.value;


    // Filter tasks

    const visibleTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesPriority;

    });


    // Group tasks according to status

    const todoTasks = visibleTasks.filter(
        task => task.status === "todo"
    );

    const progressTasks = visibleTasks.filter(
        task => task.status === "progress"
    );

    const completedTasks = visibleTasks.filter(
        task => task.status === "done"
    );


    // Add task cards to columns

    todoTasks.forEach(task => {
        todoList.appendChild(createTaskCard(task));
    });

    progressTasks.forEach(task => {
        progressList.appendChild(createTaskCard(task));
    });

    completedTasks.forEach(task => {
        doneList.appendChild(createTaskCard(task));
    });


    // Empty state messages

    if (todoTasks.length === 0) {
        todoList.innerHTML =
            '<div class="empty-state">No tasks here yet.</div>';
    }

    if (progressTasks.length === 0) {
        progressList.innerHTML =
            '<div class="empty-state">No tasks in progress.</div>';
    }

    if (completedTasks.length === 0) {
        doneList.innerHTML =
            '<div class="empty-state">No completed tasks yet.</div>';
    }


    // Update column counts

    document.getElementById("todoCount").textContent =
        todoTasks.length;

    document.getElementById("progressCount").textContent =
        progressTasks.length;

    document.getElementById("doneCount").textContent =
        completedTasks.length;


    // Update dashboard statistics

    updateStatistics();

}


// 11. EVENT DELEGATION

board.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button || !board.contains(button)) return;

    const taskId = button.dataset.id;

    const action = button.dataset.action;

    if (action === "edit") {

        editTask(taskId);

    } else if (action === "next") {

        moveTask(taskId, 1);

    } else if (action === "previous") {

        moveTask(taskId, -1);

    } else if (action === "delete") {

        deleteTask(taskId);

    }

});


// 12. EDIT TASK

function editTask(id) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;

    taskDescription.value = task.description || "";

    taskPriority.value = task.priority;

    taskStatus.value = task.status;

    taskDate.value = task.date || "";

    formHeading.textContent = "Edit Your Task";

    submitBtn.textContent = "Update Task";

    cancelEditBtn.hidden = false;

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// 13. MOVE TASK IN BOTH DIRECTIONS

function moveTask(id, direction) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    const currentIndex = statusOrder.indexOf(task.status);

    const newIndex = currentIndex + direction;

    // Prevent invalid movement

    if (newIndex < 0 || newIndex >= statusOrder.length) {
        return;
    }

    // Update task status

    task.status = statusOrder[newIndex];

    saveTasks();

    render();

}


// 14. DELETE TASK

function deleteTask(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(
        task => task.id !== id
    );

    // Reset form if the deleted task was being edited

    if (editingTaskId === id) {

        taskForm.reset();

        resetForm();

    }

    saveTasks();

    render();

}


// 15. UPDATE DASHBOARD STATISTICS

function updateStatistics() {

    const total = tasks.length;

    const todo = tasks.filter(
        task => task.status === "todo"
    ).length;

    const progress = tasks.filter(
        task => task.status === "progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "done"
    ).length;


    document.getElementById("totalTasks").textContent = total;

    document.getElementById("todoTasks").textContent = todo;

    document.getElementById("progressTasks").textContent = progress;

    document.getElementById("completedTasks").textContent = completed;


    // Completion percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

}


// 16. SEARCH TASKS

searchInput.addEventListener("input", function () {

    render();

});


// 17. FILTER TASKS BY PRIORITY

priorityFilter.addEventListener("change", function () {

    render();

});


// 18. DARK AND LIGHT MODE

function applyTheme(isDark) {

    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

}

const savedTheme = localStorage.getItem("taskflowTheme");

applyTheme(savedTheme === "dark");


themeToggle.addEventListener("click", function () {

    const isDark =
        !document.body.classList.contains("dark-mode");

    applyTheme(isDark);

    localStorage.setItem(
        "taskflowTheme",
        isDark ? "dark" : "light"
    );

});


// 19. INITIALIZE APPLICATION

displayDate();

render();

console.log("TaskFlow Week 2 Initialized Successfully 🚀");
