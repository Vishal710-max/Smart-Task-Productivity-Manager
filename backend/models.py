# models.py
# ============================================
# Database Models (Helper Functions)
# Functions to interact with the database
# ============================================

from database import get_connection

# ==========================================
# USER MODEL
# ==========================================

def create_user(name, email, hashed_password):
    """Insert a new user into the users table."""
    conn   = get_connection()
    cursor = conn.cursor()
    query  = "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)"
    cursor.execute(query, (name, email, hashed_password))
    conn.commit()
    user_id = cursor.lastrowid   # Get the ID of the newly created user
    cursor.close()
    conn.close()
    return user_id


def get_user_by_email(email):
    """Find a user by their email address. Returns a dict or None."""
    conn   = get_connection()
    cursor = conn.cursor(dictionary=True)  # dictionary=True returns rows as dicts
    query  = "SELECT * FROM users WHERE email = %s"
    cursor.execute(query, (email,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()
    return user


def get_user_by_id(user_id):
    """Find a user by their ID. Returns a dict or None."""
    conn   = get_connection()
    cursor = conn.cursor(dictionary=True)
    query  = "SELECT id, name, email, created_at FROM users WHERE id = %s"
    cursor.execute(query, (user_id,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()
    return user


# ==========================================
# TASK MODEL
# ==========================================

def create_task(title, description, priority, due_date, user_id):
    """Insert a new task for a user."""
    conn   = get_connection()
    cursor = conn.cursor()
    query  = """
        INSERT INTO tasks (title, description, priority, due_date, user_id)
        VALUES (%s, %s, %s, %s, %s)
    """
    cursor.execute(query, (title, description, priority, due_date, user_id))
    conn.commit()
    task_id = cursor.lastrowid
    cursor.close()
    conn.close()
    return task_id


def get_all_tasks(user_id):
    """Get all tasks belonging to a specific user."""
    conn   = get_connection()
    cursor = conn.cursor(dictionary=True)
    query  = "SELECT * FROM tasks WHERE user_id = %s ORDER BY created_at DESC"
    cursor.execute(query, (user_id,))
    tasks = cursor.fetchall()
    cursor.close()
    conn.close()
    # Convert date objects to strings for JSON serialization
    for task in tasks:
        if task.get("due_date"):
            task["due_date"] = str(task["due_date"])
        if task.get("created_at"):
            task["created_at"] = str(task["created_at"])
    return tasks


def get_task_by_id(task_id, user_id):
    """Get a single task by its ID (only if it belongs to the user)."""
    conn   = get_connection()
    cursor = conn.cursor(dictionary=True)
    query  = "SELECT * FROM tasks WHERE id = %s AND user_id = %s"
    cursor.execute(query, (task_id, user_id))
    task = cursor.fetchone()
    cursor.close()
    conn.close()
    if task:
        if task.get("due_date"):
            task["due_date"] = str(task["due_date"])
        if task.get("created_at"):
            task["created_at"] = str(task["created_at"])
    return task


def update_task(task_id, user_id, title, description, priority, status, due_date):
    """Update an existing task."""
    conn   = get_connection()
    cursor = conn.cursor()
    query  = """
        UPDATE tasks
        SET title=%s, description=%s, priority=%s, status=%s, due_date=%s
        WHERE id=%s AND user_id=%s
    """
    cursor.execute(query, (title, description, priority, status, due_date, task_id, user_id))
    conn.commit()
    rows_affected = cursor.rowcount
    cursor.close()
    conn.close()
    return rows_affected > 0   # True if update was successful


def delete_task(task_id, user_id):
    """Delete a task (only if it belongs to the user)."""
    conn   = get_connection()
    cursor = conn.cursor()
    query  = "DELETE FROM tasks WHERE id = %s AND user_id = %s"
    cursor.execute(query, (task_id, user_id))
    conn.commit()
    rows_affected = cursor.rowcount
    cursor.close()
    conn.close()
    return rows_affected > 0


def toggle_task_status(task_id, user_id):
    """Toggle a task's status between Pending and Completed."""
    conn   = get_connection()
    cursor = conn.cursor()
    query  = """
        UPDATE tasks
        SET status = IF(status = 'Pending', 'Completed', 'Pending')
        WHERE id = %s AND user_id = %s
    """
    cursor.execute(query, (task_id, user_id))
    conn.commit()
    rows_affected = cursor.rowcount
    cursor.close()
    conn.close()
    return rows_affected > 0


def get_dashboard_stats(user_id):
    """Get task counts for the dashboard summary."""
    conn   = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Total tasks
    cursor.execute("SELECT COUNT(*) AS total FROM tasks WHERE user_id = %s", (user_id,))
    total = cursor.fetchone()["total"]

    # Completed tasks
    cursor.execute(
        "SELECT COUNT(*) AS completed FROM tasks WHERE user_id = %s AND status = 'Completed'",
        (user_id,)
    )
    completed = cursor.fetchone()["completed"]

    # Pending tasks
    cursor.execute(
        "SELECT COUNT(*) AS pending FROM tasks WHERE user_id = %s AND status = 'Pending'",
        (user_id,)
    )
    pending = cursor.fetchone()["pending"]

    cursor.close()
    conn.close()

    return {
        "total"    : total,
        "completed": completed,
        "pending"  : pending
    }
