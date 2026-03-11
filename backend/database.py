# database.py
# ============================================
# Database Connection Helper
# Creates and returns a MySQL connection
# ============================================

import mysql.connector
from config import Config

def initialize_database():
    """
    Initializes the database by creating tables if they don't exist.
    Call this once at application startup.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(100)        NOT NULL,
            email       VARCHAR(150)        NOT NULL UNIQUE,
            password    VARCHAR(255)        NOT NULL,
            created_at  DATETIME            DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Create tasks table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            title       VARCHAR(200)        NOT NULL,
            description TEXT,
            priority    ENUM('Low', 'Medium', 'High')   DEFAULT 'Medium',
            status      ENUM('Pending', 'Completed')    DEFAULT 'Pending',
            due_date    DATE,
            created_at  DATETIME            DEFAULT CURRENT_TIMESTAMP,
            user_id     INT                 NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    conn.commit()
    cursor.close()
    conn.close()

def get_connection():
    """
    Creates and returns a new MySQL database connection.
    Automatically creates the database if it doesn't exist and AUTO_CREATE_DB is True.
    Call this function wherever you need to run a query.
    """
    try:
        # First, try to connect to the database directly
        connection = mysql.connector.connect(
            host     = Config.MYSQL_HOST,
            user     = Config.MYSQL_USER,
            password = Config.MYSQL_PASSWORD,
            database = Config.MYSQL_DB
        )
        return connection
    except mysql.connector.Error as err:
        if err.errno == 1049 and Config.AUTO_CREATE_DB:  # Database doesn't exist
            # Connect without database to create it
            temp_connection = mysql.connector.connect(
                host     = Config.MYSQL_HOST,
                user     = Config.MYSQL_USER,
                password = Config.MYSQL_PASSWORD
            )
            temp_cursor = temp_connection.cursor()
            temp_cursor.execute(f"CREATE DATABASE IF NOT EXISTS {Config.MYSQL_DB}")
            temp_cursor.close()
            temp_connection.close()
            
            # Now connect to the newly created database
            connection = mysql.connector.connect(
                host     = Config.MYSQL_HOST,
                user     = Config.MYSQL_USER,
                password = Config.MYSQL_PASSWORD,
                database = Config.MYSQL_DB
            )
            return connection
        else:
            raise  # Re-raise the error if it's not the database not found error or auto-create is disabled
