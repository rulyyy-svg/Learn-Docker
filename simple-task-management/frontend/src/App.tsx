
import { useEffect, useState } from "react";
import api from "./services/api";
import type { Task } from "./types/task";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  // Mengambil data task dari API
  const fetchTasks = async () => {
    try {
      const response = await api.get<Task[]>("/Task");
      setTasks(response.data);
      setError("");
    } catch (error) {
      console.error(error);
      setError("Gagal mengambil data task.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Reset form
  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
  };

  // Menambahkan task baru
  const handleCreateTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      await api.post("/Task", {
        title,
        description,
        isCompleted: false,
      });

      resetForm();
      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Gagal menambahkan task.");
    }
  };

  // Memilih task yang akan diedit
  const handleEdit = (task: Task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
  };

  // Mengubah data task
  const handleUpdateTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (editingId === null) return;

    const currentTask = tasks.find(
      (task) => task.id === editingId
    );

    if (!currentTask) return;

    try {
      await api.put(`/Task/${editingId}`, {
        title,
        description,
        isCompleted: currentTask.isCompleted,
      });

      resetForm();
      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Gagal memperbarui task.");
    }
  };

  // Mengubah status task
  const handleToggleStatus = async (task: Task) => {
    try {
      await api.put(`/Task/${task.id}`, {
        title: task.title,
        description: task.description,
        isCompleted: !task.isCompleted,
      });

      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Gagal mengubah status task.");
    }
  };

  // Menghapus task
  const handleDeleteTask = async (id: number) => {
    const confirmDelete = window.confirm(
      "Apakah kamu yakin ingin menghapus task ini?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/Task/${id}`);

      await fetchTasks();
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus task.");
    }
  };

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "700px",
        margin: "auto",
      }}
    >
      <h1>Simple Task Management</h1>

      <h2>
        {editingId === null ? "Add New Task" : "Edit Task"}
      </h2>

      {/* Form Create dan Update */}
      <form
        onSubmit={
          editingId === null
            ? handleCreateTask
            : handleUpdateTask
        }
      >
        <div style={{ marginBottom: "10px" }}>
          <label>Title</label>
          <br />
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter task title"
            required
            style={{
              width: "100%",
              padding: "10px",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>Description</label>
          <br />
          <textarea
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Enter task description"
            required
            style={{
              width: "100%",
              padding: "10px",
              boxSizing: "border-box",
            }}
          />
        </div>

        <button type="submit">
          {editingId === null ? "Add Task" : "Update Task"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            onClick={resetForm}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      <hr style={{ margin: "25px 0" }} />

      {/* Daftar Task */}
      <h2>Task List</h2>

      {loading ? (
        <p>Loading tasks...</p>
      ) : error ? (
        <p>{error}</p>
      ) : tasks.length === 0 ? (
        <p>No tasks available.</p>
      ) : (
        tasks.map((task) => (
          <div
            key={task.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "10px",
              borderRadius: "8px",
            }}
          >
            <h3>{task.title}</h3>

            <p>{task.description}</p>

            <p>
              Status:{" "}
              {task.isCompleted ? "Completed" : "Pending"}
            </p>

            <button onClick={() => handleEdit(task)}>
              Edit
            </button>

            <button
              onClick={() => handleToggleStatus(task)}
              style={{ marginLeft: "10px" }}
            >
              {task.isCompleted
                ? "Mark as Pending"
                : "Mark as Completed"}
            </button>

            <button
              onClick={() => handleDeleteTask(task.id)}
              style={{
                marginLeft: "10px",
                backgroundColor: "#dc2626",
                color: "white",
                border: "none",
                padding: "5px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
