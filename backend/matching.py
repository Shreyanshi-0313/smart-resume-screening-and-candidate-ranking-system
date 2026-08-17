"""
Candidate Matching & Ranking Engine
Calculates:
1. Skill Match Score (50%)
2. TF-IDF Cosine Similarity Score (30%)
3. Experience Match Score (20%)
Weighted Formula: Final Score = (Skill * 0.50) + (Similarity * 0.30) + (Experience * 0.20)
"""
from nlp_processor import compute_tfidf_cosine_similarity

def calculate_candidate_scores(candidate, job):
    # 1. Skill Match Score (50%)
    req_skills = [s.strip().lower() for s in job.get('required_skills', []) if s.strip()]
    cand_skills = [s.strip().lower() for s in candidate.get('skills', []) if s.strip()]
    
    matched = [s for s in req_skills if s in cand_skills]
    missing = [s for s in req_skills if s not in cand_skills]
    
    if req_skills:
        skill_score = (len(matched) / len(req_skills)) * 100.0
    else:
        skill_score = 100.0
        
    skill_score = round(skill_score, 1)
    
    # 2. NLP TF-IDF Cosine Similarity (30%)
    jd_full = f"{job.get('title', '')} {job.get('description', '')} {' '.join(req_skills)}"
    resume_text = candidate.get('resume_text', '')
    similarity_score = compute_tfidf_cosine_similarity(jd_full, resume_text)
    
    # 3. Experience Match (20%)
    job_exp = float(job.get('experience', 0))
    cand_exp = float(candidate.get('experience', 0))
    
    if job_exp <= 0 or cand_exp >= job_exp:
        experience_score = 100.0
    else:
        experience_score = round((cand_exp / job_exp) * 100.0, 1)
        
    # 4. Final Weighted Scoring Formula
    final_score = round((skill_score * 0.50) + (similarity_score * 0.30) + (experience_score * 0.20), 1)
    
    # 5. Match Level
    if final_score >= 90:
        match_level = "Excellent Match"
    elif final_score >= 80:
        match_level = "Very Good Match"
    elif final_score >= 70:
        match_level = "Good Match"
    elif final_score >= 60:
        match_level = "Fair Match"
    else:
        match_level = "Low Match"
        
    return {
        "skill_score": skill_score,
        "similarity_score": similarity_score,
        "experience_score": experience_score,
        "final_score": final_score,
        "matched_skills": [s.title() for s in matched],
        "missing_skills": [s.title() for s in missing],
        "match_level": match_level
    }
