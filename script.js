
/* =========================================
   TASKFLOW - JAVASCRIPT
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

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");


// 2. APPLICATION DATA

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let editingTaskId = null;


// 3. SAVE TASKS TO LOCAL STORAGE

function saveTasks() {

    localStorage.setItem(
        "taskflowTasks",
        JSON.stringify(tasks)
    );

}


// 4. DISPLAY CURRENT DATE

function displayDate() {

    const dateElement = document.getElementById("currentDate");

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

}


// 5. CREATE UNIQUE TASK ID

function generateTaskId() {

    return Date.now().toString() +
        Math.random().toString(36).slice(2, 8);

}


// 6. ADD NEW TASK

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    const description = taskDescription.value.trim();

    const priority = taskPriority.value;

    const status = taskStatus.value;

    const date = taskDate.value;

    if (!title) {

        alert("Please enter a task title.");

        return;

    }

    if (editingTaskId) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {

            task.title = title;
            task.description = description;
            task.priority = priority;
            task.status = status;
            task.date = date;

        }

        editingTaskId = null;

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

    renderTasks();

    taskForm.reset();

    resetForm();

});


// 7. RESET FORM

function resetForm() {

    editingTaskId = null;

    formHeading.textContent = "Create a New Task";

    submitBtn.textContent = "+ Add Task";

    cancelEditBtn.hidden = true;

}


// 8. CANCEL EDIT

cancelEditBtn.addEventListener("click", function () {

    taskForm.reset();

    resetForm();

});


// 9. RENDER ALL TASKS

function renderTasks() {

    todoList.innerHTML = "";

    progressList.innerHTML = "";

    doneList.innerHTML = "";

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    const selectedPriority = priorityFilter.value;

    let visibleTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesPriority;

    });


    // Group tasks by status

    const todoTasks = visibleTasks.filter(
        task => task.status === "todo"
    );

    const progressTasks = visibleTasks.filter(
        task => task.status === "progress"
    );

    const completedTasks = visibleTasks.filter(
        task => task.status === "done"
    );


    // Display tasks

    todoTasks.forEach(task => {

        todoList.appendChild(createTaskCard(task));

    });

    progressTasks.forEach(task => {

        progressList.appendChild(createTaskCard(task));

    });

    completedTasks.forEach(task => {

        doneList.appendChild(createTaskCard(task));

    });


    // Display empty messages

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


    updateStatistics();

}


// 10. CREATE TASK CARD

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


    // Action buttons

    const actions = document.createElement("div");

    actions.className = "task-actions";


    // Edit button

    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.textContent = "✏️ Edit";

    editButton.addEventListener("click", function () {

        editTask(task.id);

    });

    actions.appendChild(editButton);


    // Move button

    const moveButton = document.createElement("button");

    moveButton.type = "button";

    if (task.status === "todo") {

        moveButton.textContent = "→ Start";

    } else if (task.status === "progress") {

        moveButton.textContent = "→ Complete";

    } else {

        moveButton.textContent = "↶ Reopen";

    }

    moveButton.addEventListener("click", function () {

        moveTask(task.id);

    });

    actions.appendChild(moveButton);


    // Delete button

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.textContent = "🗑 Delete";

    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", function () {

        deleteTask(task.id);

    });

    actions.appendChild(deleteButton);


    card.appendChild(actions);

    return card;

}


// 11. EDIT TASK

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


// 12. DELETE TASK

function deleteTask(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(
        task => task.id !== id
    );

    if (editingTaskId === id) {

        taskForm.reset();

        resetForm();

    }

    saveTasks();

    renderTasks();

}


// 13. MOVE TASK

function moveTask(id) {

    const task = tasks.find(
        item => item.id === id
    );

    if (!task) return;

    if (task.status === "todo") {

        task.status = "progress";

    } else if (task.status === "progress") {

        task.status = "done";

    } else {

        task.status = "todo";

    }

    saveTasks();

    renderTasks();

}


// 14. UPDATE DASHBOARD STATISTICS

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


    document.getElementById("todoCount").textContent = todo;

    document.getElementById("progressCount").textContent = progress;

    document.getElementById("doneCount").textContent = completed;


    // Calculate completion percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

}


// 15. SEARCH TASKS

searchInput.addEventListener("input", function () {

    renderTasks();

});


// 16. FILTER TASKS BY PRIORITY

priorityFilter.addEventListener("change", function () {

    renderTasks();

});


// 17. DARK AND LIGHT MODE

function applyTheme(isDark) {

    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

}

const savedTheme = localStorage.getItem("taskflowTheme");

applyTheme(savedTheme === "dark");


themeToggle.addEventListener("click", function () {

    const isDark = !document.body.classList.contains("dark-mode");

    applyTheme(isDark);

    localStorage.setItem(
        "taskflowTheme",
        isDark ? "dark" : "light"
    );

});


// 18. INITIALIZE APPLICATION

displayDate();

renderTasks();

console.log("TaskFlow Dashboard Initialized Successfully 🚀");
