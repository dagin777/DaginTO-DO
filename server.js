const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const tasksPath = path.join(__dirname, "scripts", "tasks.json");

app.use(express.json());
app.use(express.static(__dirname));

// Read the current task list from the file.
function readTasks() {
    const fileContent = fs.readFileSync(tasksPath, "utf8");
    const tasks = JSON.parse(fileContent);

    if (!Array.isArray(tasks)) {
        throw new Error("tasks.json must have a name");
    }

    return tasks;
}

// Save the task array in tasks.json.
function saveTasks(tasks) {
    fs.writeFileSync(tasksPath, JSON.stringify(tasks, null, 4), "utf8");
}

// Get all tasks.
app.get("/api/tasks", (req, res) => {
    try {
        res.json(readTasks());
    } catch (error) {
        console.error("Error reading tasks.json:", error);
        res.status(500).json({ error: "Could not read the task list" });
    }
});

// Add a task.
app.post("/api/tasks", (req, res) => {
    try {
        const taskName = typeof req.body.taskName === "string"
            ? req.body.taskName.trim()
            : "";

        const important = req.body.important === true;

        if (!taskName) {
            return res.status(400).json({ error: "Name can't be empty" });
        }

        const tasks = readTasks();

        tasks.push({
            taskName: taskName,
            Status: important ? "Important" : "Pending"
        });

        saveTasks(tasks);
        res.status(201).json({ message: "Task added", tasks });
    } catch (error) {
        console.error("Error adding task:", error);
        res.status(500).json({ error: "Could not save the task" });
    }
});

// Mark a task as completed.
app.patch("/api/tasks/:id/complete", (req, res) => {
    try {
        const id = Number(req.params.id);
        const tasks = readTasks();

        if (!Number.isInteger(id) || id < 0 || id >= tasks.length) {
            return res.status(404).json({ error: "Task not found" });
        }

        tasks[id].Status = "Completed";
        saveTasks(tasks);

        res.json({ message: "Task has been completed", tasks });
    } catch (error) {
        console.error("Task was not changed because of error", error);
        res.status(500).json({ error: "Could not update the task" });
    }
});

// Delete a task.
app.delete("/api/tasks/:id", (req, res) => {
    try {
        const id = Number(req.params.id);
        const tasks = readTasks();

        if (!Number.isInteger(id) || id < 0 || id >= tasks.length) {
            return res.status(404).json({ error: "Task was not found" });
        }

        tasks.splice(id, 1);
        saveTasks(tasks);

        res.json({ message: "Task has been deleted", tasks });
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).json({ error: "Task was not load" });
    }
});



app.listen(PORT, "0.0.0.0", () => {
    console.log(`TO-DO запущен на порту ${PORT}`);
});
