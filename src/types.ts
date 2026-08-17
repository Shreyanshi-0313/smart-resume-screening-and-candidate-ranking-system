export interface Job {
  id: string;
  title: string;
  company: string;
  category?: string;
  department?: string;
  required_skills: string[];
  preferred_skills: string[];
  experience: number; // in years
  description: string;
  created_at: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  experience: number; // in years
  skills: string[];
  resume_filename: string;
  resume_text: string;
  created_at: string;
}

export type ApplicationStatus = 'Pending' | 'Shortlisted' | 'Rejected';

export interface ScoringWeights {
  skillWeight: number; // default 50
  similarityWeight: number; // default 30
  experienceWeight: number; // default 20
}

export interface AdminUser {
  username: string;
  name: string;
  role: 'Super Admin' | 'HR Lead' | 'Technical Recruiter';
  avatar?: string;
  email: string;
  loginTime: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  user: string;
  category: 'auth' | 'weights' | 'jobs' | 'candidates' | 'system';
}

export interface Application {
  id: string;
  job_id: string;
  candidate_id: string;
  skill_score: number;
  similarity_score: number;
  experience_score: number;
  final_score: number;
  matched_skills: string[];
  missing_skills: string[];
  preferred_matched_skills: string[];
  match_level: 'Excellent Match' | 'Very Good Match' | 'Good Match' | 'Fair Match' | 'Low Match';
  explanation: string[];
  status: ApplicationStatus;
  created_at: string;
}

export interface RankedCandidate {
  candidate: Candidate;
  application: Application;
  rank: number;
}

export interface AnalyticsStats {
  totalJobs: number;
  totalCandidates: number;
  totalApplications: number;
  shortlistedCount: number;
  rejectedCount: number;
  pendingCount: number;
  averageScore: number;
  highestScore: number;
  scoreDistribution: { range: string; count: number }[];
  statusDistribution: { name: string; value: number; color: string }[];
  topSkillsFrequency: { skill: string; candidatesWithSkill: number; jobsRequiringSkill: number }[];
}

export interface TFIDFVectorDetail {
  word: string;
  tf_jd: number;
  tf_resume: number;
  idf: number;
  tfidf_jd: number;
  tfidf_resume: number;
  product: number;
}

export interface TFIDFCalculationResult {
  jdTokens: string[];
  resumeTokens: string[];
  vocabulary: string[];
  vectorDetails: TFIDFVectorDetail[];
  dotProduct: number;
  magnitudeJD: number;
  magnitudeResume: number;
  cosineSimilarity: number;
  similarityPercentage: number;
}

export interface VivaQuestion {
  id: number;
  category: 'NLP & Algorithms' | 'System Architecture' | 'Database & Backend' | 'Project Scope & Ethics';
  question: string;
  answer: string;
  keyPoints: string[];
}
