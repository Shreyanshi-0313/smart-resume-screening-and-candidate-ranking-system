import fs from 'fs';
import path from 'path';
import { Job, Candidate, Application, AnalyticsStats, RankedCandidate, ScoringWeights, SystemAuditLog } from '../types';
import { screenCandidateAgainstJob, parseResumeDetails } from './nlpEngine';
import { TARGET_JOB_PRESETS } from '../data/jobPresets';

const DATA_DIR = path.join(process.cwd(), 'database');
const DB_FILE = path.join(DATA_DIR, 'smart_resume.json');

interface DatabaseSchema {
  jobs: Job[];
  candidates: Candidate[];
  applications: Application[];
  weights?: ScoringWeights;
  auditLogs?: SystemAuditLog[];
}

export class DBStore {
  private data: DatabaseSchema = {
    jobs: [],
    candidates: [],
    applications: [],
    weights: {
      skillWeight: 50,
      similarityWeight: 30,
      experienceWeight: 20
    },
    auditLogs: []
  };

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        if (!this.data.weights) {
          this.data.weights = { skillWeight: 50, similarityWeight: 30, experienceWeight: 20 };
        }
        if (!this.data.auditLogs) {
          this.data.auditLogs = [];
        }
      } else {
        this.seedInitialDemoData();
      }
    } catch (err) {
      console.error('Error loading DB from file, seeding fresh demo data:', err);
      this.seedInitialDemoData();
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving DB:', err);
    }
  }

  public getWeights(): ScoringWeights {
    return this.data.weights || { skillWeight: 50, similarityWeight: 30, experienceWeight: 20 };
  }

  public setWeights(newWeights: ScoringWeights, user: string = 'Admin'): ScoringWeights {
    this.data.weights = {
      skillWeight: Number(newWeights.skillWeight) || 50,
      similarityWeight: Number(newWeights.similarityWeight) || 30,
      experienceWeight: Number(newWeights.experienceWeight) || 20
    };

    // Re-screen all applications with updated formula weights
    for (const job of this.data.jobs) {
      for (const cand of this.data.candidates) {
        const screened = screenCandidateAgainstJob(cand, job, this.data.weights);
        const app = this.data.applications.find(
          (a) => a.job_id === job.id && a.candidate_id === cand.id
        );
        if (app) {
          app.skill_score = screened.skill_score;
          app.similarity_score = screened.similarity_score;
          app.experience_score = screened.experience_score;
          app.final_score = screened.final_score;
          app.matched_skills = screened.matched_skills;
          app.missing_skills = screened.missing_skills;
          app.preferred_matched_skills = screened.preferred_matched_skills;
          app.match_level = screened.match_level;
          app.explanation = screened.explanation;
        }
      }
    }

    this.addAuditLog(
      'Updated Scoring Weights',
      `Weights changed: Skill ${this.data.weights.skillWeight}%, Similarity ${this.data.weights.similarityWeight}%, Experience ${this.data.weights.experienceWeight}%`,
      user,
      'weights'
    );

    this.save();
    return this.data.weights;
  }

  public getAuditLogs(): SystemAuditLog[] {
    return this.data.auditLogs || [];
  }

  public addAuditLog(
    action: string,
    details: string,
    user: string = 'Admin',
    category: 'auth' | 'weights' | 'jobs' | 'candidates' | 'system' = 'system'
  ): SystemAuditLog {
    if (!this.data.auditLogs) this.data.auditLogs = [];
    const log: SystemAuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      action,
      details,
      user,
      category
    };
    this.data.auditLogs.unshift(log);
    // Keep max 150 logs
    if (this.data.auditLogs.length > 150) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 150);
    }
    this.save();
    return log;
  }

  public seedInitialDemoData() {
    const defaultJobs: Job[] = TARGET_JOB_PRESETS.slice(0, 6).map((p, idx) => ({
      id: `job-${idx + 1}`,
      title: p.title,
      company: p.company,
      category: p.category,
      department: p.department,
      required_skills: p.required_skills,
      preferred_skills: p.preferred_skills,
      experience: p.experience,
      description: p.description,
      created_at: new Date(Date.now() - (6 - idx) * 86400000).toISOString()
    }));

    const defaultCandidates: Candidate[] = [
      {
        id: 'cand-1',
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        phone: '+91 98765 43210',
        education: 'B.Tech in Computer Science, NIT Trichy',
        experience: 3.2,
        skills: ['Python', 'Flask', 'SQL', 'Git', 'Docker', 'PostgreSQL', 'REST API', 'Linux'],
        resume_filename: 'Rahul_Sharma_Resume.pdf',
        resume_text: `RAHUL SHARMA
Email: rahul.sharma@example.com | Phone: +91 98765 43210 | Bangalore, India
LinkedIn: linkedin.com/in/rahulsharma-dev | GitHub: github.com/rahulsharma

SUMMARY
Results-driven Backend Python Developer with 3.2 years of experience building secure RESTful microservices and web APIs using Python, Flask, and PostgreSQL. Proven track record in optimizing database queries, implementing automated CI/CD with Git, and containerizing services using Docker.

EXPERIENCE
Software Engineer - NexaTech Solutions (2022 - Present | 3+ years)
• Architected scalable web services and backend APIs using Python and Flask framework.
• Designed relational database schemas in PostgreSQL and MySQL, improving query performance by 35%.
• Integrated Git version control, postman API testing, and deployed microservices inside Docker containers.
• Collaborated in an Agile Scrum team to deliver high-availability customer portals.

TECHNICAL SKILLS
• Programming Languages: Python, JavaScript, SQL, C++
• Frameworks & Tools: Flask, REST API, Git, Docker, PostgreSQL, MySQL, Linux, Postman
• Methodologies: Agile, Object Oriented Programming, System Design

EDUCATION
• B.Tech in Computer Science and Engineering - National Institute of Technology (2018 - 2022) | CGPA: 8.7/10

PROJECTS
• Inventory Management REST Service: Built Flask web API connected to PostgreSQL with authentication.
• Automated Log Parser: Python script processing server logs with regular expressions.`,
        created_at: new Date(Date.now() - 4 * 86400000).toISOString()
      },
      {
        id: 'cand-2',
        name: 'Priya Singh',
        email: 'priya.singh@example.com',
        phone: '+91 98112 34567',
        education: 'B.E. in Information Technology, Pune University',
        experience: 2.5,
        skills: ['Python', 'Django', 'SQL', 'Git', 'REST API', 'MySQL', 'HTML', 'CSS'],
        resume_filename: 'Priya_Singh_Resume.pdf',
        resume_text: `PRIYA SINGH
Email: priya.singh@example.com | Phone: +91 98112 34567 | Pune, India

OBJECTIVE
Motivated Software Developer with 2.5 years of industry experience in Python web development, Django backend, SQL databases, and Git collaboration.

PROFESSIONAL EXPERIENCE
Associate Python Developer - Apex InfoSystems (2023 - Present)
• Developed web applications using Python, Django, and MySQL database backends.
• Built RESTful API endpoints and integrated responsive frontend interfaces.
• Managed repository branches and release workflows using Git and GitHub.

SKILLS
• Python, Django, SQL, MySQL, Git, REST API, HTML, CSS, JavaScript

EDUCATION
• B.E. in Information Technology, Savitribai Phule Pune University (2019 - 2023)`,
        created_at: new Date(Date.now() - 4 * 86400000).toISOString()
      },
      {
        id: 'cand-3',
        name: 'Neha Verma',
        email: 'neha.verma@example.com',
        phone: '+91 99223 88990',
        education: 'B.Tech in Computer Engineering, Delhi Technological University',
        experience: 2.0,
        skills: ['Python', 'Flask', 'SQL', 'AWS', 'Pandas', 'Git', 'Docker'],
        resume_filename: 'Neha_Verma_Resume.pdf',
        resume_text: `NEHA VERMA
Email: neha.verma@example.com | Phone: +91 99223 88990 | New Delhi, India

PROFESSIONAL SUMMARY
Python Developer with 2 years of experience developing cloud-native web backends with Python, Flask, SQL, and AWS services. Passionate about automated testing and containerization.

EXPERIENCE
Python Backend Engineer - CloudPeak Technologies (2023 - Present | 2 years)
• Implemented Flask microservices and serverless endpoints deployed on AWS EC2 and S3.
• Queried and structured data using SQL databases and Pandas data manipulation.
• Managed containerized environments with Docker and maintained version control in Git.

SKILLS
• Languages & Frameworks: Python, Flask, SQL, AWS, Docker, Git, Pandas

EDUCATION
• B.Tech in Computer Engineering - DTU Delhi (2019 - 2023)`,
        created_at: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 'cand-4',
        name: 'Amit Kumar',
        email: 'amit.kumar@example.com',
        phone: '+91 97654 12345',
        education: 'Master of Computer Applications (MCA), BIT Mesra',
        experience: 4.0,
        skills: ['Java', 'Spring Boot', 'SQL', 'MySQL', 'Git', 'Microservices', 'REST API'],
        resume_filename: 'Amit_Kumar_Resume.pdf',
        resume_text: `AMIT KUMAR
Email: amit.kumar@example.com | Phone: +91 97654 12345 | Hyderabad, India

SUMMARY
Senior Java Developer with 4 years of experience in enterprise application development using Java, Spring Boot, SQL, and Microservices architecture.

EXPERIENCE
Java Backend Developer - Infospectrum Corp (2021 - Present | 4 years)
• Built enterprise-grade REST APIs in Java with Spring Boot.
• Designed SQL database queries in MySQL and Oracle.
• Managed CI/CD and repository branching with Git.

SKILLS
• Java, Spring Boot, SQL, MySQL, Git, REST API, Microservices

EDUCATION
• MCA (Master of Computer Applications) - BIT Mesra (2018 - 2021)`,
        created_at: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 'cand-5',
        name: 'Vikram Joshi',
        email: 'vikram.joshi@example.com',
        phone: '+91 98450 77661',
        education: 'B.Tech in Information Science, RVCE Bangalore',
        experience: 3.5,
        skills: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'REST API', 'Tailwind CSS', 'Docker', 'Git'],
        resume_filename: 'Vikram_Joshi_Resume.pdf',
        resume_text: `VIKRAM JOSHI
Email: vikram.joshi@example.com | Phone: +91 98450 77661 | Bangalore, India

PROFILE
Full Stack JavaScript/TypeScript Engineer with 3.5 years of experience delivering high-impact web applications using React, Node.js, Express, MongoDB, and Tailwind CSS.

EXPERIENCE
Full Stack Developer - HyperScale Web (2022 - Present | 3.5 years)
• Built single-page web applications with React, TypeScript, and Tailwind CSS.
• Developed REST APIs with Node.js, Express, and MongoDB.
• Deployed microservices using Docker containers and monitored with Git CI/CD.

SKILLS
• React, Node.js, JavaScript, TypeScript, MongoDB, REST API, Express, Docker, Tailwind CSS, Git

EDUCATION
• B.Tech Information Science - RV College of Engineering (2018 - 2022)`,
        created_at: new Date(Date.now() - 2 * 86400000).toISOString()
      },
      {
        id: 'cand-6',
        name: 'Ananya Patel',
        email: 'ananya.patel@example.com',
        phone: '+91 99881 22334',
        education: 'M.Tech in Artificial Intelligence, IIT Bombay',
        experience: 2.8,
        skills: ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'SQL', 'NLP', 'Docker'],
        resume_filename: 'Ananya_Patel_Resume.pdf',
        resume_text: `ANANYA PATEL
Email: ananya.patel@example.com | Phone: +91 99881 22334 | Mumbai, India

SUMMARY
AI/ML Engineer with 2.8 years of expertise in Machine Learning, Deep Learning, NLP algorithms, and predictive analytics using Python, TensorFlow, PyTorch, and Scikit-learn.

EXPERIENCE
Machine Learning Engineer - CogniCore AI (2023 - Present | 2.8 years)
• Developed NLP and Machine Learning classification models in Python with Scikit-learn and TensorFlow.
• Handled large SQL datasets, feature engineering with Pandas and NumPy.
• Containerized inference models using Docker and evaluated cosine similarity metrics.

SKILLS
• Python, Machine Learning, TensorFlow, PyTorch, Scikit-learn, SQL, Pandas, NumPy, Deep Learning, NLP, Docker

EDUCATION
• M.Tech in AI & Data Science - IIT Bombay (2021 - 2023)`,
        created_at: new Date(Date.now() - 2 * 86400000).toISOString()
      },
      {
        id: 'cand-7',
        name: 'Siddharth Rao',
        email: 'siddharth.rao@example.com',
        phone: '+91 97110 55443',
        education: 'BCA (Bachelor of Computer Applications), Bangalore University',
        experience: 1.0,
        skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Bootstrap', 'Git'],
        resume_filename: 'Siddharth_Rao_Resume.pdf',
        resume_text: `SIDDHARTH RAO
Email: siddharth.rao@example.com | Phone: +91 97110 55443 | Bangalore, India

OBJECTIVE
Entry-level Frontend Web Developer with 1 year of hands-on experience in HTML, CSS, JavaScript, React, and Bootstrap styling.

EXPERIENCE
Junior Web Developer Intern - WebSpark Studio (2024 | 1 year)
• Designed landing pages using React, HTML5, CSS3, and Bootstrap.
• Tracked code revisions using Git and GitHub.

SKILLS
• HTML, CSS, JavaScript, React, Bootstrap, Git

EDUCATION
• BCA - Bangalore University (2021 - 2024)`,
        created_at: new Date(Date.now() - 1 * 86400000).toISOString()
      },
      {
        id: 'cand-8',
        name: 'Sneha Reddy',
        email: 'sneha.reddy@example.com',
        phone: '+91 98800 11223',
        education: 'B.Tech in Computer Science, IIIT Hyderabad',
        experience: 4.0,
        skills: ['Python', 'Flask', 'Django', 'SQL', 'PostgreSQL', 'Git', 'Docker', 'Kubernetes', 'AWS', 'REST API', 'Redis'],
        resume_filename: 'Sneha_Reddy_Resume.pdf',
        resume_text: `SNEHA REDDY
Email: sneha.reddy@example.com | Phone: +91 98800 11223 | Hyderabad, India

SUMMARY
Senior Python Backend Specialist with 4 years of experience building fault-tolerant distributed web architectures using Python, Flask, PostgreSQL, Docker, and AWS cloud.

EXPERIENCE
Senior Backend Engineer - ZenScale Cloud (2021 - Present | 4 years)
• Engineered low-latency REST APIs in Python (Flask & Django) serving 2M+ requests/day.
• Managed PostgreSQL and Redis clustering, automated continuous deployment in AWS with Docker & Kubernetes.
• Enforced strict Git code review standards and unit testing.

SKILLS
• Python, Flask, Django, SQL, PostgreSQL, AWS, Docker, Kubernetes, Git, REST API, Redis

EDUCATION
• B.Tech in CSE - IIIT Hyderabad (2017 - 2021)`,
        created_at: new Date(Date.now() - 1 * 86400000).toISOString()
      }
    ];

    this.data.jobs = defaultJobs;
    this.data.candidates = defaultCandidates;
    this.data.applications = [];

    // Automatically screen all candidates against all jobs to populate initial application scores
    for (const job of defaultJobs) {
      for (const cand of defaultCandidates) {
        const screened = screenCandidateAgainstJob(cand, job);
        let status: 'Pending' | 'Shortlisted' | 'Rejected' = 'Pending';
        // Assign demo statuses for realism
        if (screened.final_score >= 88) status = 'Shortlisted';
        else if (screened.final_score < 65) status = 'Rejected';

        this.data.applications.push({
          id: `app-${job.id}-${cand.id}`,
          job_id: job.id,
          candidate_id: cand.id,
          skill_score: screened.skill_score,
          similarity_score: screened.similarity_score,
          experience_score: screened.experience_score,
          final_score: screened.final_score,
          matched_skills: screened.matched_skills,
          missing_skills: screened.missing_skills,
          preferred_matched_skills: screened.preferred_matched_skills,
          match_level: screened.match_level,
          explanation: screened.explanation,
          status,
          created_at: new Date().toISOString()
        });
      }
    }

    this.save();
  }

  // Jobs operations
  public getJobs(): Job[] {
    return this.data.jobs;
  }

  public getJob(id: string): Job | undefined {
    return this.data.jobs.find((j) => j.id === id);
  }

  public createJob(jobData: Omit<Job, 'id' | 'created_at'>, user: string = 'Admin'): Job {
    const newJob: Job = {
      ...jobData,
      id: `job-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    this.data.jobs.unshift(newJob);

    // Screen existing candidates against this new job
    const weights = this.getWeights();
    for (const cand of this.data.candidates) {
      const screened = screenCandidateAgainstJob(cand, newJob, weights);
      this.data.applications.push({
        id: `app-${newJob.id}-${cand.id}`,
        job_id: newJob.id,
        candidate_id: cand.id,
        skill_score: screened.skill_score,
        similarity_score: screened.similarity_score,
        experience_score: screened.experience_score,
        final_score: screened.final_score,
        matched_skills: screened.matched_skills,
        missing_skills: screened.missing_skills,
        preferred_matched_skills: screened.preferred_matched_skills,
        match_level: screened.match_level,
        explanation: screened.explanation,
        status: 'Pending',
        created_at: new Date().toISOString()
      });
    }

    this.addAuditLog('Created Job Profile', `Added "${newJob.title}" (${newJob.company})`, user, 'jobs');
    this.save();
    return newJob;
  }

  public addPresetJob(presetId: string, user: string = 'Admin'): Job | null {
    const preset = TARGET_JOB_PRESETS.find((p) => p.presetId === presetId);
    if (!preset) return null;

    const newJob: Job = {
      id: `job-${Date.now()}`,
      title: preset.title,
      company: preset.company,
      category: preset.category,
      department: preset.department,
      required_skills: preset.required_skills,
      preferred_skills: preset.preferred_skills,
      experience: preset.experience,
      description: preset.description,
      created_at: new Date().toISOString()
    };
    this.data.jobs.unshift(newJob);

    const weights = this.getWeights();
    for (const cand of this.data.candidates) {
      const screened = screenCandidateAgainstJob(cand, newJob, weights);
      this.data.applications.push({
        id: `app-${newJob.id}-${cand.id}`,
        job_id: newJob.id,
        candidate_id: cand.id,
        skill_score: screened.skill_score,
        similarity_score: screened.similarity_score,
        experience_score: screened.experience_score,
        final_score: screened.final_score,
        matched_skills: screened.matched_skills,
        missing_skills: screened.missing_skills,
        preferred_matched_skills: screened.preferred_matched_skills,
        match_level: screened.match_level,
        explanation: screened.explanation,
        status: 'Pending',
        created_at: new Date().toISOString()
      });
    }

    this.addAuditLog('Loaded Preset Job', `Imported preset "${preset.title}"`, user, 'jobs');
    this.save();
    return newJob;
  }

  public deleteJob(id: string, user: string = 'Admin'): boolean {
    const idx = this.data.jobs.findIndex((j) => j.id === id);
    if (idx !== -1) {
      const title = this.data.jobs[idx].title;
      this.data.jobs.splice(idx, 1);
      this.data.applications = this.data.applications.filter((a) => a.job_id !== id);
      this.addAuditLog('Deleted Job Profile', `Removed job "${title}"`, user, 'jobs');
      this.save();
      return true;
    }
    return false;
  }

  // Candidates operations
  public getCandidates(): Candidate[] {
    return this.data.candidates;
  }

  public getCandidate(id: string): Candidate | undefined {
    return this.data.candidates.find((c) => c.id === id);
  }

  public addCandidateFromResume(resumeText: string, filename: string): Candidate {
    const parsed = parseResumeDetails(resumeText, filename);
    const newCand: Candidate = {
      id: `cand-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      education: parsed.education,
      experience: parsed.experience,
      skills: parsed.skills,
      resume_filename: filename,
      resume_text: resumeText,
      created_at: new Date().toISOString()
    };

    this.data.candidates.unshift(newCand);

    // Screen against all existing jobs
    const weights = this.getWeights();
    for (const job of this.data.jobs) {
      const screened = screenCandidateAgainstJob(newCand, job, weights);
      this.data.applications.push({
        id: `app-${job.id}-${newCand.id}`,
        job_id: job.id,
        candidate_id: newCand.id,
        skill_score: screened.skill_score,
        similarity_score: screened.similarity_score,
        experience_score: screened.experience_score,
        final_score: screened.final_score,
        matched_skills: screened.matched_skills,
        missing_skills: screened.missing_skills,
        preferred_matched_skills: screened.preferred_matched_skills,
        match_level: screened.match_level,
        explanation: screened.explanation,
        status: 'Pending',
        created_at: new Date().toISOString()
      });
    }

    this.save();
    return newCand;
  }

  // Screening & Ranking
  public getRankingsForJob(jobId: string): RankedCandidate[] {
    const job = this.getJob(jobId);
    if (!job) return [];

    const jobApps = this.data.applications.filter((a) => a.job_id === jobId);
    const result: RankedCandidate[] = [];

    for (const app of jobApps) {
      const cand = this.getCandidate(app.candidate_id);
      if (cand) {
        result.push({
          candidate: cand,
          application: app,
          rank: 0
        });
      }
    }

    // Sort descending by final score
    result.sort((a, b) => b.application.final_score - a.application.final_score);

    // Assign sequential ranks 1, 2, 3...
    result.forEach((item, index) => {
      item.rank = index + 1;
    });

    return result;
  }

  public screenAllCandidatesForJob(jobId: string): RankedCandidate[] {
    const job = this.getJob(jobId);
    if (!job) return [];

    const weights = this.getWeights();
    for (const cand of this.data.candidates) {
      const screened = screenCandidateAgainstJob(cand, job, weights);
      const existingApp = this.data.applications.find(
        (a) => a.job_id === jobId && a.candidate_id === cand.id
      );

      if (existingApp) {
        existingApp.skill_score = screened.skill_score;
        existingApp.similarity_score = screened.similarity_score;
        existingApp.experience_score = screened.experience_score;
        existingApp.final_score = screened.final_score;
        existingApp.matched_skills = screened.matched_skills;
        existingApp.missing_skills = screened.missing_skills;
        existingApp.preferred_matched_skills = screened.preferred_matched_skills;
        existingApp.match_level = screened.match_level;
        existingApp.explanation = screened.explanation;
      } else {
        this.data.applications.push({
          id: `app-${job.id}-${cand.id}`,
          job_id: job.id,
          candidate_id: cand.id,
          skill_score: screened.skill_score,
          similarity_score: screened.similarity_score,
          experience_score: screened.experience_score,
          final_score: screened.final_score,
          matched_skills: screened.matched_skills,
          missing_skills: screened.missing_skills,
          preferred_matched_skills: screened.preferred_matched_skills,
          match_level: screened.match_level,
          explanation: screened.explanation,
          status: 'Pending',
          created_at: new Date().toISOString()
        });
      }
    }

    this.save();
    return this.getRankingsForJob(jobId);
  }

  public updateCandidateStatus(
    candidateId: string,
    jobId: string,
    status: 'Pending' | 'Shortlisted' | 'Rejected',
    user: string = 'Recruiter'
  ): boolean {
    const app = this.data.applications.find(
      (a) => a.candidate_id === candidateId && a.job_id === jobId
    );
    if (app) {
      app.status = status;
      const cand = this.getCandidate(candidateId);
      this.addAuditLog(
        `Candidate Status: ${status}`,
        `Marked candidate "${cand?.name || candidateId}" as ${status}`,
        user,
        'candidates'
      );
      this.save();
      return true;
    }
    return false;
  }

  public bulkUpdateCandidateStatus(
    candidateIds: string[],
    jobId: string,
    status: 'Pending' | 'Shortlisted' | 'Rejected',
    user: string = 'Admin'
  ): number {
    let updatedCount = 0;
    for (const cid of candidateIds) {
      const app = this.data.applications.find(
        (a) => a.candidate_id === cid && a.job_id === jobId
      );
      if (app) {
        app.status = status;
        updatedCount++;
      }
    }
    if (updatedCount > 0) {
      this.addAuditLog(
        `Bulk Status Update: ${status}`,
        `Updated ${updatedCount} candidates to "${status}"`,
        user,
        'candidates'
      );
      this.save();
    }
    return updatedCount;
  }

  public purgeAllCandidates(user: string = 'Admin'): boolean {
    const count = this.data.candidates.length;
    this.data.candidates = [];
    this.data.applications = [];
    this.addAuditLog('Purged All Candidates', `Removed all ${count} candidate records from database`, user, 'candidates');
    this.save();
    return true;
  }

  // Analytics Computation
  public getAnalytics(): AnalyticsStats {
    const totalJobs = this.data.jobs.length;
    const totalCandidates = this.data.candidates.length;
    const totalApplications = this.data.applications.length;

    let shortlistedCount = 0;
    let rejectedCount = 0;
    let pendingCount = 0;
    let scoreSum = 0;
    let highestScore = 0;

    const ranges = [
      { range: '90-100%', min: 90, max: 100, count: 0 },
      { range: '80-89%', min: 80, max: 89.9, count: 0 },
      { range: '70-79%', min: 70, max: 79.9, count: 0 },
      { range: '60-69%', min: 60, max: 69.9, count: 0 },
      { range: '<60%', min: 0, max: 59.9, count: 0 }
    ];

    for (const app of this.data.applications) {
      if (app.status === 'Shortlisted') shortlistedCount++;
      else if (app.status === 'Rejected') rejectedCount++;
      else pendingCount++;

      scoreSum += app.final_score;
      if (app.final_score > highestScore) {
        highestScore = app.final_score;
      }

      for (const r of ranges) {
        if (app.final_score >= r.min && app.final_score <= r.max) {
          r.count++;
          break;
        }
      }
    }

    const averageScore = totalApplications > 0 ? Number((scoreSum / totalApplications).toFixed(1)) : 0;

    // Status breakdown
    const statusDistribution = [
      { name: 'Shortlisted', value: shortlistedCount, color: '#10B981' },
      { name: 'Pending', value: pendingCount, color: '#F59E0B' },
      { name: 'Rejected', value: rejectedCount, color: '#EF4444' }
    ];

    // Skill frequencies across all candidates and job requirements
    const skillCountMap: Record<string, { candCount: number; jobCount: number }> = {};
    for (const cand of this.data.candidates) {
      for (const s of cand.skills) {
        if (!skillCountMap[s]) skillCountMap[s] = { candCount: 0, jobCount: 0 };
        skillCountMap[s].candCount++;
      }
    }
    for (const job of this.data.jobs) {
      for (const s of job.required_skills) {
        if (!skillCountMap[s]) skillCountMap[s] = { candCount: 0, jobCount: 0 };
        skillCountMap[s].jobCount++;
      }
    }

    const topSkillsFrequency = Object.entries(skillCountMap)
      .map(([skill, counts]) => ({
        skill,
        candidatesWithSkill: counts.candCount,
        jobsRequiringSkill: counts.jobCount
      }))
      .sort((a, b) => (b.candidatesWithSkill + b.jobsRequiringSkill) - (a.candidatesWithSkill + a.jobsRequiringSkill))
      .slice(0, 10);

    return {
      totalJobs,
      totalCandidates,
      totalApplications,
      shortlistedCount,
      rejectedCount,
      pendingCount,
      averageScore,
      highestScore,
      scoreDistribution: ranges.map((r) => ({ range: r.range, count: r.count })),
      statusDistribution,
      topSkillsFrequency
    };
  }
}

export const db = new DBStore();
