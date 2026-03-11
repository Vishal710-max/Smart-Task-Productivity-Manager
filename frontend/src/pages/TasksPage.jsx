// src/pages/TasksPage.jsx
// ============================================
// Tasks Management Page
// Full CRUD: Create, Read, Update, Delete tasks
// ============================================

import { useState, useEffect } from "react";
import { getTasks, createTask, updateTask, deleteTask, toggleTask } from "../services/api";

// ----------------------------------------
// Task Form Component (Add / Edit)
// ----------------------------------------
function TaskForm({ onSubmit, onCancel, initialData = null }) {
  const [title,       setTitle]       = useState(initialData?.title       || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [priority,    setPriority]    = useState(initialData?.priority    || "Medium");
  const [status,      setStatus]      = useState(initialData?.status      || "Pending");
  const [dueDate,     setDueDate]     = useState(initialData?.due_date    || "");

  const isEditing = !!initialData;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, description, priority, status, due_date: dueDate });
  };

  return (
    <div className="form-card">
      <h3>{isEditing ? "✏️ Edit Task" : "➕ Add New Task"}</h3>
      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="form-group">
          <label>Task Title *</label>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Add details (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        {/* Priority and Status row */}
        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Only show status when editing */}
          {isEditing && (
            <div className="form-group">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          )}

          {/* Due Date */}
          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        {/* Form buttons */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {isEditing ? "Save Changes" : "Add Task"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}


// ----------------------------------------
// Priority Badge Component
// ----------------------------------------
function PriorityBadge({ priority }) {
  const classMap = {
    High  : "badge badge-high",
    Medium: "badge badge-medium",
    Low   : "badge badge-low",
  };
  return <span className={classMap[priority] || "badge"}>{priority}</span>;
}


// ----------------------------------------
// Main Tasks Page Component
// ----------------------------------------
export default function TasksPage() {
  const [tasks,       setTasks]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [showForm,    setShowForm]    = useState(false);
  const [editingTask, setEditingTask] = useState(null);  // Task being edited
  const [filter,      setFilter]      = useState("All"); // Filter: All / Pending / Completed

  // Load tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await getTasks();
      setTasks(response.data.tasks);
    } catch (err) {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  // Show a success message that auto-hides after 3 seconds
  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  // ---- CREATE ----
  const handleCreate = async (taskData) => {
    try {
      await createTask(taskData);
      showSuccess("Task created successfully!");
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create task.");
    }
  };

  // ---- UPDATE ----
  const handleUpdate = async (taskData) => {
    try {
      await updateTask(editingTask.id, taskData);
      showSuccess("Task updated successfully!");
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update task.");
    }
  };

  // ---- DELETE ----
  const handleDelete = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await deleteTask(taskId);
      showSuccess("Task deleted.");
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task.");
    }
  };

  // ---- TOGGLE STATUS ----
  const handleToggle = async (taskId) => {
    try {
      await toggleTask(taskId);
      fetchTasks();
    } catch (err) {
      setError("Failed to update task status.");
    }
  };

  // Filter tasks based on selected filter
  const filteredTasks = tasks.filter((task) => {
    if (filter === "All")       return true;
    if (filter === "Pending")   return task.status === "Pending";
    if (filter === "Completed") return task.status === "Completed";
    return true;
  });

  return (
    <div className="page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="subtitle">{tasks.length} tasks total</p>
        </div>
        {!showForm && !editingTask && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Add Task
          </button>
        )}
      </div>

      {/* Messages */}
      {error   && <div className="alert alert-error"   onClick={() => setError("")}>{error} ×</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Add Task Form */}
      {showForm && (
        <TaskForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Edit Task Form */}
      {editingTask && (
        <TaskForm
          initialData={editingTask}
          onSubmit={handleUpdate}
          onCancel={() => setEditingTask(null)}
        />
      )}

      {/* Filter Tabs */}
      <div className="filter-tabs">
        {["All", "Pending", "Completed"].map((f) => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
            <span className="tab-count">
              {f === "All"       ? tasks.length                                   : ""}
              {f === "Pending"   ? tasks.filter(t => t.status === "Pending").length   : ""}
              {f === "Completed" ? tasks.filter(t => t.status === "Completed").length : ""}
            </span>
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && <div className="loading">Loading tasks...</div>}

      {/* Tasks Table */}
      {!loading && filteredTasks.length > 0 && (
        <div className="table-container">
          <table className="tasks-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id} className={task.status === "Completed" ? "row-completed" : ""}>
                  {/* Status Toggle Checkbox */}
                  <td>
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.status === "Completed"}
                      onChange={() => handleToggle(task.id)}
                      title="Toggle complete"
                    />
                  </td>

                  {/* Title and Description */}
                  <td>
                    <div className="task-title">{task.title}</div>
                    {task.description && (
                      <div className="task-desc">{task.description}</div>
                    )}
                  </td>

                  {/* Priority Badge */}
                  <td><PriorityBadge priority={task.priority} /></td>

                  {/* Due Date */}
                  <td className="task-date">
                    {task.due_date ? task.due_date : "—"}
                  </td>

                  {/* Action Buttons */}
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn btn-sm btn-edit"
                        onClick={() => { setEditingTask(task); setShowForm(false); }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-delete"
                        onClick={() => handleDelete(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTasks.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No {filter !== "All" ? filter.toLowerCase() : ""} tasks found</h3>
          <p>
            {filter === "All"
              ? "Add your first task to get started!"
              : `No ${filter.toLowerCase()} tasks right now.`}
          </p>
        </div>
      )}
    </div>
  );
}
