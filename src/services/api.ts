import { Job, Candidate, RankedCandidate, AnalyticsStats, ScoringWeights, AdminUser, SystemAuditLog } from '../types';

export const api = {
  // Jobs
  async getJobs(): Promise<Job[]> {
    const res = await fetch('/api/jobs');
    const data = await res.json();
    return data.jobs || [];
  },

  async createJob(jobData: Omit<Job, 'id' | 'created_at'>, user?: string): Promise<Job> {
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...jobData, user })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to create job');
    return data.job;
  },

  async addPresetJob(presetId: string, user?: string): Promise<Job> {
    const res = await fetch('/api/jobs/preset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ presetId, user })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to add preset job');
    return data.job;
  },

  async getJob(id: string): Promise<{ job: Job; rankings: RankedCandidate[] }> {
    const res = await fetch(`/api/jobs/${id}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Job not found');
    return { job: data.job, rankings: data.rankings || [] };
  },

  async deleteJob(id: string, user?: string): Promise<boolean> {
    const res = await fetch(`/api/jobs/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user })
    });
    const data = await res.json();
    return data.success;
  },

  // Candidates & Upload
  async getCandidates(): Promise<Candidate[]> {
    const res = await fetch('/api/candidates');
    const data = await res.json();
    return data.candidates || [];
  },

  async getCandidate(id: string): Promise<Candidate> {
    const res = await fetch(`/api/candidates/${id}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Candidate not found');
    return data.candidate;
  },

  async uploadResumes(formData: FormData): Promise<{ count: number; candidates: Candidate[] }> {
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Upload failed');
    return { count: data.candidates?.length || 0, candidates: data.candidates || [] };
  },

  async uploadTextResumes(textResumes: { filename: string; text: string }[]): Promise<{ count: number; candidates: Candidate[] }> {
    const formData = new FormData();
    formData.append('textResumes', JSON.stringify(textResumes));
    return this.uploadResumes(formData);
  },

  // Screening & Ranking
  async getRankings(jobId: string): Promise<RankedCandidate[]> {
    const res = await fetch(`/api/rankings/${jobId}`);
    const data = await res.json();
    return data.rankings || [];
  },

  async screenJob(jobId: string): Promise<RankedCandidate[]> {
    const res = await fetch(`/api/screen/${jobId}`, { method: 'POST' });
    const data = await res.json();
    return data.rankings || [];
  },

  async updateCandidateStatus(candidateId: string, jobId: string, status: 'Pending' | 'Shortlisted' | 'Rejected', user?: string): Promise<boolean> {
    const res = await fetch(`/api/candidate/${candidateId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId, status, user })
    });
    const data = await res.json();
    return data.success;
  },

  // Admin Bulk Actions
  async bulkUpdateCandidateStatus(candidateIds: string[], jobId: string, status: 'Pending' | 'Shortlisted' | 'Rejected', user?: string): Promise<number> {
    const res = await fetch('/api/admin/bulk-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateIds, jobId, status, user })
    });
    const data = await res.json();
    return data.updatedCount || 0;
  },

  async purgeCandidates(user?: string): Promise<boolean> {
    const res = await fetch('/api/admin/purge-candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user })
    });
    const data = await res.json();
    return data.success;
  },

  // Weights Management
  async getWeights(): Promise<ScoringWeights> {
    const res = await fetch('/api/weights');
    const data = await res.json();
    return data.weights || { skillWeight: 50, similarityWeight: 30, experienceWeight: 20 };
  },

  async updateWeights(weights: ScoringWeights, user?: string): Promise<ScoringWeights> {
    const res = await fetch('/api/weights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...weights, user })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update weights');
    return data.weights;
  },

  // Admin Auth & Logs
  async adminLogin(credentials: { username?: string; password?: string; role?: string }): Promise<AdminUser> {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Login failed');
    return data.user;
  },

  async getAuditLogs(): Promise<SystemAuditLog[]> {
    const res = await fetch('/api/admin/logs');
    const data = await res.json();
    return data.logs || [];
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsStats> {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    return data.analytics;
  },

  // Reset Demo Data
  async seedDemoData(): Promise<boolean> {
    const res = await fetch('/api/demo/seed', { method: 'POST' });
    const data = await res.json();
    return data.success;
  },

  // Optional AI analysis
  async analyzeWithAI(payload: {
    candidateName: string;
    resumeText: string;
    jobTitle: string;
    jobDescription: string;
    matchedSkills: string[];
    missingSkills: string[];
  }): Promise<{
    aiExecutiveSummary?: string;
    interviewQuestions?: string[];
    vivaNote?: string;
    isOffline?: boolean;
  }> {
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.json();
  }
};
