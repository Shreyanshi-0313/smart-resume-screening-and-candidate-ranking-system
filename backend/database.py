"""
Database initialization and connection manager using SQLite.
Academic Project: Smart Resume Screening and Candidate Ranking System
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'database', 'smart_resume.db')

def get_db_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Table 1: jobs
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        required_skills TEXT NOT NULL,
        preferred_skills TEXT,
        experience REAL DEFAULT 0,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Table 2: candidates
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS candidates (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        education TEXT,
        experience REAL DEFAULT 0,
        skills TEXT,
        resume_filename TEXT,
        resume_text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ''')

    # Table 3: applications (Candidate screening results against specific jobs)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS applications (
        id TEXT PRIMARY KEY,
        job_id TEXT NOT NULL,
        candidate_id TEXT NOT NULL,
        skill_score REAL DEFAULT 0,
        similarity_score REAL DEFAULT 0,
        experience_score REAL DEFAULT 0,
        final_score REAL DEFAULT 0,
        matched_skills TEXT,
        missing_skills TEXT,
        status TEXT DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
    )
    ''')

    conn.commit()
    conn.close()
    print("SQLite database tables initialized successfully.")

if __name__ == '__main__':
    init_db()
