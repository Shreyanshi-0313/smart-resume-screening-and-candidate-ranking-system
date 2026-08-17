# SmartHire NLP: Smart Resume Screening & Candidate Ranking System

An intelligent, explainable Natural Language Processing (NLP) web application designed for automated resume parsing, candidate scoring, and multi-dimensional recruitment ranking against target job specifications.

Built as an industry-standard, production-ready full-stack application and final-year academic capstone project.

---

About Me

Name: Shreyanshi Upadhyay


I am a passionate computer science student interested in software development, artificial intelligence, and machine learning. I developed this projec to explore how NLP and AI techniques can be used to automate resume screening and candidate ranking. Through this project, I aimed to build a practical solution that reduces manual screening effort and helps recruiters identify suitable candidates more efficiently.

---

## 📌 Project Overview & Abstract

Recruiters and talent acquisition teams receive hundreds of resumes per job opening. Manual screening is time-consuming, prone to human fatigue, and subjective. **SmartHire NLP** automates the end-to-end recruitment screening pipeline:

1. **Resume Ingestion & Parsing**: Extracts raw text, candidate contact information (email, phone, name), education, work experience, and technical skill sets from uploaded PDF, DOCX, and TXT files.
2. **NLP Text Preprocessing**: Tokenizes, cleans, removes domain stopwords, and normalizes unstructured resume content.
3. **Skill Entity Extraction**: Canonicalizes skill variations (e.g., `React.js` / `ReactJS` $\to$ `React`, `PostgreSQL` / `Postgres` $\to$ `SQL`) using an enriched taxonomy of 100+ technologies.
4. **TF-IDF & Cosine Similarity Analysis**: Computes the high-dimensional contextual alignment between resume text and job description specifications.
5. **Multi-Factor Weighted Ranking**: Combines exact/preferred skill matching, contextual cosine similarity, and normalized experience scoring into an explainable, customizable composite score ($0 - 100\%$).
6. **Admin & Recruiter Governance**: Dynamic scoring weight adjustment, real-time candidate comparison, PDF reporting, CSV/JSON export, and complete audit logging.

---

## 🔬 Mathematical & Algorithmic Foundations

### 1. TF-IDF (Term Frequency - Inverse Document Frequency)
TF-IDF calculates the relative statistical importance of a word in a specific resume relative to the entire corpus of job descriptions and candidate documents.

$$\text{TF}(t, d) = \frac{f_{t, d}}{\sum_{t' \in d} f_{t', d}}$$

$$\text{IDF}(t, D) = \ln\left(1 + \frac{|D|}{1 + |\{d \in D : t \in d\}|}\right)$$

$$\text{TF-IDF}(t, d, D) = \text{TF}(t, d) \times \text{IDF}(t, D)$$

---

### 2. Cosine Similarity Metric
Measures the contextual orientation between the normalized TF-IDF vector of the resume $\vec{u}$ and the target job description vector $\vec{v}$:

$$\text{Cosine Similarity}(\vec{u}, \vec{v}) = \frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \|\vec{v}\|} = \frac{\sum_{i=1}^n u_i v_i}{\sqrt{\sum_{i=1}^n u_i^2} \sqrt{\sum_{i=1}^n v_i^2}}$$

---

### 3. Dynamic Composite Ranking Score
Candidate suitability is evaluated using an explainable multi-attribute utility function:

$$\text{Final Score} = \left( w_{\text{skill}} \times S_{\text{skill}} \right) + \left( w_{\text{sim}} \times S_{\text{similarity}} \right) + \left( w_{\text{exp}} \times S_{\text{experience}} \right)$$

*Where default recruiter weights are:*
- **Skill Match Weight ($w_{\text{skill}}$)**: $50\%$
- **Contextual TF-IDF Similarity ($w_{\text{sim}}$)**: $30\%$
- **Experience Alignment ($w_{\text{exp}}$)**: $20\%$
- *(Configurable in real time via the Admin Control Panel)*

---

## ✨ Key Features & Capabilities

- **Interactive Dashboard**: High-level KPI metrics (Total Resumes, Average Fit Score, Shortlist Count, Top Missing Skills).
- **Target Job Description Catalog**: 10 pre-configured industry presets (Python Developer, React Frontend, Machine Learning, DevOps, Java Spring Boot, Cyber Security, Data Analyst, QA Automation, Node.js Full Stack, Mobile App Developer) with custom job creation.
- **Multi-Format Resume Parser**: Drag-and-drop or manual upload supporting `.pdf`, `.docx`, and `.txt` files with instant extraction preview.
- **Candidate Rankings & Filtering**: Dynamic filtering by threshold (All, High Fit $\ge 70\%$, Moderate $40-69\%$, Low $< 40\%$), status management (`Applied`, `Reviewing`, `Shortlisted`, `Rejected`), search, and sorting.
- **Side-by-Side Candidate Comparison**: Compare 2 to 4 candidates simultaneously across skill sets, missing requirements, experience gaps, and semantic metrics.
- **Recruiter Analytics & Visualizations**: Interactive charts powered by Recharts (Score Distribution, Skill Demand vs Supply, Experience Correlation, Hiring Pipeline Funnel).
- **Admin Control Panel**:
  - Secure credential authentication (`admin` / `admin123` or `demo_recruiter` / `demo123`).
  - Real-time scoring weight adjustment with instant background re-screening.
  - 1-click bulk status actions (e.g., Shortlist all $\ge 70\%$, Reject all $< 40\%$).
  - Full audit trail logging actions with timestamps and user details.
- **Viva & Defense Guide**: Interactive academic reference tab with architecture diagrams, formulas, interview Q&A, and technical justifications.
- **Data Export & Reporting**: Export candidate rankings to CSV, JSON, and print-ready summary reports.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend UI** | React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons |
| **Data Visualization** | Recharts, Canvas Confetti |
| **Backend Server** | Express.js, TypeScript, TSX, Node.js |
| **Document Processing** | Multer, PDF-Parse, Mammoth (DOCX) |
| **NLP Engine** | Custom In-Memory Vectorizer, Tokenizer, Stopwords Engine, Skill Ontology Dictionary |
| **Bundler & Build Tool** | Vite 6, ESBuild |

---

## 🚀 Quick Start & Local Setup Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher (or `bun` / `pnpm` / `yarn`)

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/smarthire-nlp-resume-screener.git
cd smarthire-nlp-resume-screener
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a local `.env` file (or copy from `.env.example`):
```bash
cp .env.example .env
```
*(No external API keys are required for core NLP parsing and screening).*

### 4. Start Development Server
```bash
npm run dev
```
Open your browser and navigate to:
```
http://localhost:3000
```

### 5. Build for Production
```bash
npm run build
npm start
```

---

## 📤 How to Upload to GitHub

Follow these simple steps in your terminal to create and publish this project to GitHub:

### Step 1: Initialize Git in your project directory
```bash
git init
```

### Step 2: Stage and commit all files
```bash
git add .
git commit -m "Initial commit: SmartHire NLP Resume Screening and Ranking System"
```

### Step 3: Create a new repository on GitHub
1. Go to [GitHub](https://github.com/new).
2. Name your repository (e.g., `smarthire-nlp-resume-screener`).
3. Set visibility to **Public** (or **Private**).
4. Do **not** initialize with a README, .gitignore, or license (they are already included).
5. Click **Create repository**.

### Step 4: Link your local repository and push
```bash
# Rename default branch to main
git branch -M main

# Add remote origin URL (replace with your repository URL)
git remote add origin https://github.com/YOUR_USERNAME/smarthire-nlp-resume-screener.git

# Push code to GitHub
git push -u origin main
```

---

## 📂 Project Directory Structure

```text
├── index.html                   # Browser entry point
├── package.json                 # Project dependencies & scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite configuration
├── server.ts                    # Express backend & API proxy server
├── .gitignore                   # Ignored files (node_modules, dist, etc.)
├── .env.example                 # Example environment variables
├── metadata.json                # Project metadata
├── README.md                    # Project documentation
│
└── src/
    ├── main.tsx                 # React main entry
    ├── App.tsx                  # Root application container & tab router
    ├── index.css                # Global Tailwind CSS styling
    ├── types.ts                 # TypeScript type definitions & interfaces
    │
    ├── components/              # Modular UI components
    │   ├── Header.tsx           # Top navigation bar & target job selector
    │   ├── Sidebar.tsx          # Main sidebar navigation & quick weights
    │   ├── DashboardView.tsx    # Executive overview & KPI stats
    │   ├── JobsView.tsx         # Target jobs catalog & job creator
    │   ├── ResumeUploadView.tsx # Resume ingestion & batch processor
    │   ├── RankingsView.tsx     # Candidate ranking table & score breakdown
    │   ├── CandidateDetailModal.tsx # Full candidate profile modal & PDF view
    │   ├── CompareModal.tsx     # 4-way side-by-side comparison modal
    │   ├── AnalyticsView.tsx    # Recharts analytics & demographic charts
    │   ├── AdminPanelView.tsx   # Scoring weights tuner & audit logs
    │   ├── AdminAuthModal.tsx   # Recruiter login modal
    │   └── VivaGuideView.tsx    # Academic viva defense reference guide
    │
    ├── data/                    # Pre-populated datasets
    │   ├── initialData.ts       # Sample candidate resumes & target jobs
    │   └── jobPresets.ts        # 10 industry job description templates
    │
    └── services/                # Backend API & NLP logic
        ├── api.ts               # REST API client
        └── nlpEngine.ts         # Tokenizer, TF-IDF, Cosine Similarity & Skill Ontology
```

---

## 🔌 API Endpoints Reference

The Express backend provides the following RESTful API routes:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Healthcheck endpoint |
| `GET` | `/api/jobs` | Retrieve all active job descriptions |
| `POST` | `/api/jobs` | Create a new job description |
| `DELETE` | `/api/jobs/:id` | Delete a job description |
| `GET` | `/api/candidates` | Retrieve all candidate profiles |
| `POST` | `/api/candidates` | Create/upload a new candidate resume |
| `PATCH` | `/api/candidates/:id/status` | Update candidate status (`Shortlisted`, etc.) |
| `DELETE` | `/api/candidates/:id` | Delete a candidate |
| `GET` | `/api/rankings/:jobId` | Get ranked candidates evaluated against a specific job |
| `GET` | `/api/analytics` | Get aggregate pipeline metrics and analytics |
| `GET` | `/api/weights` | Retrieve current scoring weights |
| `POST` | `/api/weights` | Update scoring weights and recompute rankings |
| `GET` | `/api/admin/audit` | Retrieve recruiter audit activity logs |
| `POST` | `/api/admin/bulk-status` | Bulk update candidate statuses by score threshold |
| `POST` | `/api/reset` | Reset database to initial sample demo data |

---

## 🎓 Academic Viva Defense & Examination Q&A

**Q1: Why use TF-IDF with Cosine Similarity over basic keyword search?**  
*A:* Keyword search only checks binary existence. TF-IDF down-weights ubiquitous terms (like "team", "project", "work") and amplifies specialized domain terminology. Cosine similarity calculates angle rather than magnitude, ensuring longer resumes don't receive unfair advantage over concise resumes.

**Q2: How does the system handle skill synonyms and variations?**  
*A:* An integrated Skill Ontology dictionary canonicalizes variations (e.g. `ReactJS`, `React.js`, `React native frontend` $\to$ `React`; `PostgreSQL`, `MySQL`, `RDBMS` $\to$ `SQL`) before computing the Jaccard/weighted skill match score.

**Q3: How is algorithmic bias prevented?**  
*A:* The scoring formula relies strictly on objective technical skills, parsed work experience, and domain relevance. Sensitive demographic attributes (age, gender, ethnicity, photo) are excluded from the mathematical feature vector.

---

## 📄 License & Attribution
Developed for academic presentation and recruitment workflow automation. Free to use, modify, and distribute under the MIT License.
