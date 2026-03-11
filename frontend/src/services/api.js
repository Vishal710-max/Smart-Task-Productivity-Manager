// src/services/api.js
// ============================================
// Axios API Service
// All HTTP calls to the Flask backend go here
// ============================================

import axios from "axios";

// Base URL of the Flask backend
const API_URL = "http://localhost:5000";

// ----------------------------------------
// Create an axios instance with base URL
// ----------------------------------------
const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// ----------------------------------------
// Interceptor: Attach JWT token to every request
// Reads the token from localStorage automatically
// ----------------------------------------
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============================================
// AUTH API CALLS
// ============================================

// Register a new user
export const registerUser = (name, email, password) =>
  api.post("/register", { name, email, password });

// Login with email and password
export const loginUser = (email, password) =>
  api.post("/login", { email, password });

// Get the logged-in user's profile
export const getProfile = () => api.get("/profile");

// ============================================
// DASHBOARD API CALL
// ============================================

// Get task summary stats for the dashboard
export const getDashboard = () => api.get("/dashboard");

// ============================================
// TASK API CALLS (CRUD)
// ============================================

// Get all tasks for the logged-in user
export const getTasks = () => api.get("/tasks");

// Get a single task by ID
export const getTask = (id) => api.get(`/tasks/${id}`);

// Create a new task
export const createTask = (taskData) => api.post("/tasks", taskData);

// Update an existing task
export const updateTask = (id, taskData) => api.put(`/tasks/${id}`, taskData);

// Delete a task
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// Toggle task status (Pending <-> Completed)
export const toggleTask = (id) => api.patch(`/tasks/${id}/toggle`);

export default api;
