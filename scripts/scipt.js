let taskDiv = document.getElementById("tasks");
let addTaskButton = document.getElementById("addtask");

let taskModal = document.getElementById("taskModal");
let taskForm = document.getElementById("taskForm");
let taskNameInput = document.getElementById("taskNameInput");
let importantInput = document.getElementById("importantInput");
let cancelAddButton = document.getElementById("cancelAdd");

// Load tasks with Node.js and display them.
async function loadTasks() {
    try {
        let response = await fetch("/api/tasks");

        if (!response.ok) {
            throw new Error("Could not load tasks");
        }

        let taskList = await response.json();
        taskDiv.innerHTML = "";

        for (let i = 0; i < taskList.length; i++) {
            let task = taskList[i];

            let taskHTML = document.createElement("div");
            taskHTML.classList.add("task-item");

            let taskName = document.createElement("span");
            taskName.classList.add("task-name");
            taskName.textContent = task.taskName;

            if (task.Status === "Important") {
                taskName.classList.add("important-task");
            } else if (task.Status === "Completed") {
                taskName.classList.add("completed-task");
            }

            let taskActions = document.createElement("div");
            taskActions.classList.add("task-actions");

            // Complete button.
            let completeTask = document.createElement("button");
            completeTask.classList.add("button", "small-button");
            completeTask.textContent = task.Status === "Completed"
                ? "Completed"
                : "Complete";
            completeTask.disabled = task.Status === "Completed";

            completeTask.addEventListener("click", async function () {
                await sendTaskAction(`/api/tasks/${i}/complete`, "PATCH");
            });

            // Delete button.
            let deleteTask = document.createElement("button");
            deleteTask.classList.add("button", "small-button", "delete-button");
            deleteTask.textContent = "Delete";

            deleteTask.addEventListener("click", async function () {
                await sendTaskAction(`/api/tasks/${i}`, "DELETE");
            });

            taskActions.appendChild(completeTask);
            taskActions.appendChild(deleteTask);

            taskHTML.appendChild(taskName);
            taskHTML.appendChild(taskActions);
            taskDiv.appendChild(taskHTML);
        }
    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}

// Send a request to the server, then refresh the list.
async function sendTaskAction(url, method) {
    try {
        let response = await fetch(url, { method: method });

        if (!response.ok) {
            let result = await response.json();
            throw new Error(result.error || "Request failed");
        }

        await loadTasks();
    } catch (error) {
        console.error("Error:", error);
        alert(error.message);
    }
}

// Open the add menu.
addTaskButton.addEventListener("click", function () {
    taskForm.reset();
    taskModal.hidden = false;
    taskNameInput.focus();
});

// Close the menu without adding.
cancelAddButton.addEventListener("click", function () {
    taskModal.hidden = true;
});

// Add a new task to tasks.json through the server.
taskForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    let taskName = taskNameInput.value.trim();

    if (!taskName) {
        taskNameInput.focus();
        return;
    }

    try {
        let response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                taskName: taskName,
                important: importantInput.checked
            })
        });

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Task was not added because of an error");
        }

        taskModal.hidden = true;
        taskForm.reset();
        await loadTasks();
    } catch (error) {
        console.error("Error adding task:", error);
        alert(error.message);
    }
});

// Close the menu when clicking the darkened area around it.
taskModal.addEventListener("click", function (event) {
    if (event.target === taskModal) {
        taskModal.hidden = true;
    }
});

loadTasks();
