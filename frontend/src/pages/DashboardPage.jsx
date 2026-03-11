// src/pages/DashboardPage.jsx
// ============================================
// Dashboard Page
// Shows task summary stats for the logged-in user
// ============================================

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../services/api";
import { useAuth } from "../components/AuthContext";

export default function DashboardPage() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  const { user } = useAuth();

  // Fetch dashboard stats when component loads
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getDashboard();
        setStats(response.data.stats);
      } catch (err) {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Calculate completion percentage
  const completionPercent =
    stats && stats.total > 0
      ? Math.round((stats.completed / stats.total) * 100)
      : 0;

  return (
    <div className="page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Welcome back, <strong>{user?.name}</strong>!</p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ Add New Task</Link>
      </div>

      {/* Error */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Loading */}
      {loading && <div className="loading">Loading stats...</div>}

      {/* Stats Cards */}
      {!loading && stats && (
        <>
          <div className="stats-grid">
            {/* Total Tasks */}
            <div className="stat-card stat-total">
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">Total Tasks</span>
              </div>
            </div>

            {/* Completed Tasks */}
            <div className="stat-card stat-completed">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <span className="stat-number">{stats.completed}</span>
                <span className="stat-label">Completed</span>
              </div>
            </div>

            {/* Pending Tasks */}
            <div className="stat-card stat-pending">
              <div className="stat-icon">⏳</div>
              <div className="stat-info">
                <span className="stat-number">{stats.pending}</span>
                <span className="stat-label">Pending</span>
              </div>
            </div>
          </div>

          {/* Progress Section */}
          <div className="progress-card">
            <div className="progress-header">
              <h3>Overall Progress</h3>
              <span className="progress-percent">{completionPercent}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="progress-label">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>

          {/* Quick Action */}
          <div className="quick-action-card">
            <h3>Quick Actions</h3>
            <div className="quick-actions">
              <Link to="/tasks" className="btn btn-primary">View All Tasks</Link>
              <Link to="/tasks" className="btn btn-secondary">+ Create Task</Link>
            </div>
          </div>
        </>
      )}

      {/* Empty state when no tasks yet */}
      {!loading && stats && stats.total === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No tasks yet!</h3>
          <p>Create your first task to get started.</p>
          <Link to="/tasks" className="btn btn-primary">Create First Task</Link>
        </div>
      )}
    </div>
  );
}
