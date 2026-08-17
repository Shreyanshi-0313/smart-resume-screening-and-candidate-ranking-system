"""
Data Access Layer (DAL) and Model operations for SQLite
"""
import json
import uuid
from database import get_db_connection

class JobModel:
    @staticmethod
    def get_all():
        conn = get_db_connection()
        jobs = conn.execute('SELECT * FROM jobs ORDER BY created_at DESC').fetchall()
        conn.close()
        return [dict(j) for j in jobs]

    @staticmethod
    def get_by_id(job_id):
        conn = get_db_connection()
        job = conn.execute('SELECT * FROM jobs WHERE id = ?', (job_id,)).fetchone()
        conn.close()
        return dict(job) if job else None

    @staticmethod
    def create(title, company, required_skills, preferred_skills, experience, description):
        job_id = f"job-{uuid.uuid4().hex[:8]}"
        conn = get_db_connection()
        conn.execute('''
            INSERT INTO jobs (id, title, company, required_skills, preferred_skills, experience, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            job_id,
            title,
            company,
            json.dumps(required_skills) if isinstance(required_skills, list) else required_skills,
            json.dumps(preferred_skills) if isinstance(preferred_skills, list) else preferred_skills,
            float(experience),
            description
        ))
        conn.commit()
        conn.close()
        return JobModel.get_by_id(job_id)

    @staticmethod
    def delete(job_id):
        conn = get_db_connection()
        conn.execute('DELETE FROM jobs WHERE id = ?', (job_id,))
        conn.execute('DELETE FROM applications WHERE job_id = ?', (job_id,))
        conn.commit()
        conn.close()
        return True

class CandidateModel:
    @staticmethod
    def get_all():
        conn = get_db_connection()
        candidates = conn.execute('SELECT * FROM candidates ORDER BY created_at DESC').fetchall()
        conn.close()
        return [dict(c) for c in candidates]

    @staticmethod
    def get_by_id(candidate_id):
        conn = get_db_connection()
        cand = conn.execute('SELECT * FROM candidates WHERE id = ?', (candidate_id,)).fetchone()
        conn.close()
        return dict(cand) if cand else None

    @staticmethod
    def create(name, email, phone, education, experience, skills, resume_filename, resume_text):
        cand_id = f"cand-{uuid.uuid4().hex[:8]}"
        conn = get_db_connection()
        conn.execute('''
            INSERT INTO candidates (id, name, email, phone, education, experience, skills, resume_filename, resume_text)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            cand_id,
            name,
            email,
            phone,
            education,
            float(experience),
            json.dumps(skills) if isinstance(skills, list) else skills,
            resume_filename,
            resume_text
        ))
        conn.commit()
        conn.close()
        return CandidateModel.get_by_id(cand_id)

class ApplicationModel:
    @staticmethod
    def upsert(job_id, candidate_id, skill_score, similarity_score, experience_score, final_score, matched_skills, missing_skills, status='Pending'):
        app_id = f"app-{job_id}-{candidate_id}"
        conn = get_db_connection()
        conn.execute('''
            INSERT INTO applications (id, job_id, candidate_id, skill_score, similarity_score, experience_score, final_score, matched_skills, missing_skills, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                skill_score = excluded.skill_score,
                similarity_score = excluded.similarity_score,
                experience_score = excluded.experience_score,
                final_score = excluded.final_score,
                matched_skills = excluded.matched_skills,
                missing_skills = excluded.missing_skills
        ''', (
            app_id,
            job_id,
            candidate_id,
            float(skill_score),
            float(similarity_score),
            float(experience_score),
            float(final_score),
            json.dumps(matched_skills) if isinstance(matched_skills, list) else matched_skills,
            json.dumps(missing_skills) if isinstance(missing_skills, list) else missing_skills,
            status
        ))
        conn.commit()
        conn.close()

    @staticmethod
    def get_rankings(job_id):
        conn = get_db_connection()
        cursor = conn.execute('''
            SELECT 
                a.id as application_id,
                a.job_id,
                a.candidate_id,
                a.skill_score,
                a.similarity_score,
                a.experience_score,
                a.final_score,
                a.matched_skills,
                a.missing_skills,
                a.status,
                c.name as candidate_name,
                c.email,
                c.phone,
                c.education,
                c.experience as candidate_experience,
                c.skills as candidate_skills,
                c.resume_filename
            FROM applications a
            JOIN candidates c ON a.candidate_id = c.id
            WHERE a.job_id = ?
            ORDER BY a.final_score DESC
        ''', (job_id,))
        rows = [dict(r) for r in cursor.fetchall()]
        conn.close()
        for idx, row in enumerate(rows):
            row['rank'] = idx + 1
        return rows

    @staticmethod
    def update_status(candidate_id, job_id, status):
        conn = get_db_connection()
        conn.execute('''
            UPDATE applications 
            SET status = ?
            WHERE candidate_id = ? AND job_id = ?
        ''', (status, candidate_id, job_id))
        conn.commit()
        conn.close()
        return True
