import React from 'react';
import { 
  Briefcase, 
  Users, 
  CheckCircle2, 
  Award, 
  TrendingUp, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileText,
  PlusCircle,
  BookOpen
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Job, AnalyticsStats, RankedCandidate } from '../types';
import { NavTab } from './Sidebar';

interface DashboardViewProps {
  analytics: AnalyticsStats | null;
  activeJob: Job | undefined;
  topRanked: RankedCandidate[];
  onNavigate: (tab: NavTab) => void;
  onSelectCandidate: (candidateId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  analytics,
  activeJob,
  topRanked,
  onNavigate,
  onSelectCandidate
}) => {
  const stats = analytics || {
    totalJobs: 0,
    totalCandidates: 0,
    totalApplications: 0,
    shortlistedCount: 0,
    rejectedCount: 0,
    pendingCount: 0,
    averageScore: 0,
    highestScore: 0,
    scoreDistribution: [],
    statusDistribution: [],
    topSkillsFrequency: []
  };

  const getMatchBadge = (score: number) => {
    if (score >= 90) return { label: 'Excellent Match', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (score >= 80) return { label: 'Very Good Match', bg: 'bg-blue-100 text-blue-800 border-blue-300' };
    if (score >= 70) return { label: 'Good Match', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
    if (score >= 60) return { label: 'Fair Match', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: 'Low Match', bg: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Academic Viva Intro */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-blue-100 backdrop-blur-xs border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-blue-300" />
            <span>Academic AI/NLP Project • College Demonstration System</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Smart Resume Screening & Candidate Ranking System
          </h2>
          <p className="text-sm text-blue-100/90 leading-relaxed">
            Automated screening engine parsing PDF/DOCX resumes, extracting technical skills, computing TF-IDF cosine similarity, and calculating weighted candidate rankings in real-time.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              id="dashboard-upload-btn"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-900 hover:bg-blue-50 transition-colors shadow-xs"
            >
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Upload & Screen Resumes</span>
            </button>
            <button
              id="dashboard-create-job-btn"
              onClick={() => onNavigate('jobs')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Job Description</span>
            </button>
            <button
              id="dashboard-viva-btn"
              onClick={() => onNavigate('viva')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 border border-indigo-400/40 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Viva Questions & Formulas</span>
            </button>
          </div>
        </div>

        {/* Decorative background blur circle */}
        <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Jobs */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Total Jobs</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalJobs}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Active openings</div>
          </div>
        </div>

        {/* Total Candidates */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Total Candidates</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.totalCandidates}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Parsed resumes</div>
          </div>
        </div>

        {/* Shortlisted */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Shortlisted</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-600">{stats.shortlistedCount}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Approved candidates</div>
          </div>
        </div>

        {/* Average Score */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Average Score</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.averageScore}%</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Weighted algorithm avg</div>
          </div>
        </div>

        {/* Highest Score */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Highest Score</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-700">{stats.highestScore}%</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Top candidate match</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Distribution Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Candidate Score Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown of candidate ranking scores across all evaluated resumes</p>
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
              Weighted NLP Formula
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.scoreDistribution}>
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  formatter={(value: any) => [`${value} Candidate(s)`, 'Count']}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '12px', border: 'none' }}
                  itemStyle={{ color: '#60A5FA' }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Candidate Status Distribution (1 col) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Recruitment Status</h3>
            <p className="text-xs text-slate-500 mb-4">Current distribution of applications</p>
            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [`${value} Application(s)`, 'Count']}
                    contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '12px', border: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
            <div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mx-auto mb-1" />
              <div className="font-bold text-slate-800">{stats.shortlistedCount}</div>
              <div className="text-[10px] text-slate-500">Shortlisted</div>
            </div>
            <div>
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mx-auto mb-1" />
              <div className="font-bold text-slate-800">{stats.pendingCount}</div>
              <div className="text-[10px] text-slate-500">Pending</div>
            </div>
            <div>
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mx-auto mb-1" />
              <div className="font-bold text-slate-800">{stats.rejectedCount}</div>
              <div className="text-[10px] text-slate-500">Rejected</div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Ranked Candidates for Active Job */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Top Ranked Candidates for: {activeJob?.title || 'Target Job'}
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                {activeJob?.company}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked automatically via 50% Skill Match + 30% TF-IDF Cosine Similarity + 20% Experience Match
            </p>
          </div>

          <button
            id="dashboard-view-all-rankings-btn"
            onClick={() => onNavigate('rankings')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
          >
            <span>View Full Leaderboard ({topRanked.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {topRanked.slice(0, 4).map((item) => {
            const badge = getMatchBadge(item.application.final_score);
            return (
              <div
                key={item.candidate.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    item.rank === 1 ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                    item.rank === 2 ? 'bg-slate-200 text-slate-700 border border-slate-300' :
                    item.rank === 3 ? 'bg-amber-50 text-amber-900 border border-amber-200' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    #{item.rank}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm">
                        {item.candidate.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.bg}`}>
                        {badge.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        item.application.status === 'Shortlisted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        item.application.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {item.application.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>🎓 {item.candidate.education}</span>
                      <span>⏱ {item.candidate.experience} yrs exp</span>
                      <span>📄 {item.candidate.resume_filename}</span>
                    </div>

                    {/* Matched Skills Chips */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.application.matched_skills.slice(0, 5).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ✓ {s}
                        </span>
                      ))}
                      {item.application.missing_skills.slice(0, 2).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                          ✗ {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  {/* Score breakdown breakdown badges */}
                  <div className="text-right">
                    <div className="text-xl font-extrabold text-blue-700">
                      {item.application.final_score}%
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Skills: {item.application.skill_score}% | NLP: {item.application.similarity_score}%
                    </div>
                  </div>

                  <button
                    id={`dashboard-inspect-cand-${item.candidate.id}`}
                    onClick={() => onSelectCandidate(item.candidate.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 border border-slate-200 transition-all shadow-xs"
                  >
                    Inspect Breakdown
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mandatory Objective Non-Discrimination Disclaimer Card */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold text-slate-800 mb-0.5">
            Objective Academic Screening & Ethical Governance Statement
          </div>
          <p className="leading-relaxed">
            &ldquo;This system provides automated screening assistance based strictly on job-related resume information (technical skills, verified experience, and contextual TF-IDF content similarity). Candidate photograph, gender, religion, race, and sensitive demographic traits are completely excluded from the algorithmic evaluation. Final candidate selection should be performed by a human recruiter.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
};
