"""
Smart Resume Screening and Candidate Ranking System
Flask Backend API (College / Final-Year Academic Project)
"""
import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from database import init_db
from models import JobModel, CandidateModel, ApplicationModel
from resume_parser import parse_resume, extract_text_from_pdf, extract_text_from_docx
from matching import calculate_candidate_scores

app = Flask(__name__)
CORS(app)

# Ensure SQLite DB is initialized
init_db()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "project": "Smart Resume Screening and Candidate Ranking System",
        "version": "1.0.0-academic"
    })

# 1. Jobs Endpoints
@app.route('/api/jobs', methods=['GET', 'POST'])
def handle_jobs():
    if request.method == 'POST':
        data = request.get_json()
        title = data.get('title')
        company = data.get('company', 'Company')
        req_skills = data.get('required_skills', [])
        pref_skills = data.get('preferred_skills', [])
        experience = float(data.get('experience', 0))
        description = data.get('description', '')

        if not title or not description:
            return jsonify({"error": "Title and description are required"}), 400

        job = JobModel.create(title, company, req_skills, pref_skills, experience, description)
        
        # Screen all existing candidates against this new job
        candidates = CandidateModel.get_all()
        for cand in candidates:
            cand['skills'] = json.loads(cand['skills']) if isinstance(cand['skills'], str) else cand['skills']
            scores = calculate_candidate_scores(cand, job)
            ApplicationModel.upsert(
                job['id'], cand['id'],
                scores['skill_score'], scores['similarity_score'],
                scores['experience_score'], scores['final_score'],
                scores['matched_skills'], scores['missing_skills']
            )

        return jsonify({"success": True, "job": job}), 201
    else:
        jobs = JobModel.get_all()
        for j in jobs:
            j['required_skills'] = json.loads(j['required_skills']) if isinstance(j['required_skills'], str) else j['required_skills']
            j['preferred_skills'] = json.loads(j['preferred_skills']) if isinstance(j['preferred_skills'], str) else j['preferred_skills']
        return jsonify({"success": True, "jobs": jobs})

@app.route('/api/jobs/<job_id>', methods=['GET', 'DELETE'])
def handle_single_job(job_id):
    if request.method == 'DELETE':
        JobModel.delete(job_id)
        return jsonify({"success": True, "message": "Job deleted"})
    else:
        job = JobModel.get_by_id(job_id)
        if not job:
            return jsonify({"error": "Job not found"}), 404
        job['required_skills'] = json.loads(job['required_skills']) if isinstance(job['required_skills'], str) else job['required_skills']
        rankings = ApplicationModel.get_rankings(job_id)
        return jsonify({"success": True, "job": job, "rankings": rankings})

# 2. Resume Upload & Processing
@app.route('/api/upload', methods=['POST'])
def upload_resumes():
    files = request.files.getlist('resumes')
    created_candidates = []

    for file in files:
        filename = file.filename
        ext = os.path.splitext(filename)[1].lower()
        text = ""

        if ext == '.pdf':
            text = extract_text_from_pdf(file.stream)
        elif ext in ['.docx', '.doc']:
            text = extract_text_from_docx(file.stream)
        else:
            text = file.stream.read().decode('utf-8', errors='ignore')

        if text.strip():
            parsed = parse_resume(text, filename)
            cand = CandidateModel.create(
                parsed['name'], parsed['email'], parsed['phone'],
                parsed['education'], parsed['experience'], parsed['skills'],
                filename, text
            )
            created_candidates.append(cand)

            # Auto-screen against all jobs
            jobs = JobModel.get_all()
            for j in jobs:
                j['required_skills'] = json.loads(j['required_skills']) if isinstance(j['required_skills'], str) else j['required_skills']
                scores = calculate_candidate_scores(parsed, j)
                ApplicationModel.upsert(
                    j['id'], cand['id'],
                    scores['skill_score'], scores['similarity_score'],
                    scores['experience_score'], scores['final_score'],
                    scores['matched_skills'], scores['missing_skills']
                )

    return jsonify({
        "success": True,
        "count": len(created_candidates),
        "candidates": created_candidates
    }), 201

# 3. Candidate & Screening Rankings
@app.route('/api/rankings/<job_id>', methods=['GET'])
def get_rankings(job_id):
    rankings = ApplicationModel.get_rankings(job_id)
    return jsonify({"success": True, "rankings": rankings})

@app.route('/api/candidate/<candidate_id>/status', methods=['PUT'])
def update_status(candidate_id):
    data = request.get_json()
    job_id = data.get('job_id')
    status = data.get('status')
    if not job_id or not status:
        return jsonify({"error": "job_id and status required"}), 400
    ApplicationModel.update_status(candidate_id, job_id, status)
    return jsonify({"success": True, "message": f"Status updated to {status}"})

if __name__ == '__main__':
    print("Starting Flask Backend on http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
