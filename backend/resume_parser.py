"""
Resume Parsing & Information Extraction Module
Extracts text from PDF/DOCX and parses Name, Email, Phone, Skills, Education, Experience
"""
import re
import os

PREDEFINED_SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "react", "node.js",
    "flask", "django", "sql", "mysql", "postgresql", "mongodb", "aws", "docker",
    "git", "machine learning", "deep learning", "tensorflow", "pytorch", "html",
    "css", "tailwind", "bootstrap", "rest api", "graphql", "microservices",
    "scikit-learn", "pandas", "numpy", "kubernetes", "linux", "redis", "power bi"
]

def extract_text_from_pdf(file_stream):
    try:
        from pypdf import PdfReader
        reader = PdfReader(file_stream)
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def extract_text_from_docx(file_stream):
    try:
        import docx
        doc = docx.Document(file_stream)
        return "\n".join([p.text for p in doc.paragraphs if p.text])
    except Exception as e:
        print(f"Error reading DOCX: {e}")
        return ""

def extract_skills_from_text(text):
    if not text:
        return []
    lower_text = f" {text.lower()} "
    found_skills = []
    
    for skill in PREDEFINED_SKILLS:
        pattern = r'(?:^|[^a-zA-Z0-9_#+-])' + re.escape(skill) + r'(?:$|[^a-zA-Z0-9_#+-])'
        if re.search(pattern, lower_text, re.IGNORECASE):
            # Normalize title
            found_skills.append(skill.title() if len(skill) > 3 else skill.upper())
    
    return sorted(list(set(found_skills)))

def parse_resume(text, filename="Resume.pdf"):
    # 1. Email extraction
    email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b', text)
    email = email_match.group(0) if email_match else ""

    # 2. Phone extraction
    phone_match = re.search(r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\+?\d{10,12}', text)
    phone = phone_match.group(0) if phone_match else ""

    # 3. Name extraction heuristic
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    name = "Candidate"
    if lines:
        first_line = re.sub(r'resume|cv|curriculum vitae', '', lines[0], flags=re.IGNORECASE).strip()
        if 2 <= len(first_line) <= 40 and not '@' in first_line and not any(char.isdigit() for char in first_line[:5]):
            name = first_line
        else:
            clean_fn = re.sub(r'\.(pdf|docx|txt)$', '', filename, flags=re.IGNORECASE)
            name = clean_fn.replace('_', ' ').replace('-', ' ').title()

    # 4. Education extraction
    edu_match = re.search(r'(B\.?Tech|M\.?Tech|B\.?E\.?|BCA|MCA|B\.?Sc|M\.?Sc|Bachelor|Master|Ph\.?D)[^,\n.]*', text, re.IGNORECASE)
    education = edu_match.group(0).strip() if edu_match else "B.Tech in Computer Science"

    # 5. Experience extraction (in years)
    exp = 1.0
    exp_patterns = [
        r'(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+experience',
        r'experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)',
        r'total\s+experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)'
    ]
    for pat in exp_patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            exp = float(m.group(1))
            break

    # 6. Skills
    skills = extract_skills_from_text(text)

    return {
        "name": name,
        "email": email or f"{name.lower().replace(' ', '.')}@example.com",
        "phone": phone or "+91 98765 43210",
        "education": education,
        "experience": exp,
        "skills": skills,
        "resume_text": text
    }
