import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp, 
  Award, 
  Users, 
  Briefcase, 
  Sparkles,
  CheckCircle,
  Clock,
  Printer
} from 'lucide-react';
import { AnalyticsStats, Job, RankedCandidate } from '../types';

interface AnalyticsViewProps {
  analytics: AnalyticsStats | null;
  activeJob: Job | undefined;
  rankings: RankedCandidate[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  analytics,
  activeJob,
  rankings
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

  // Prepare score vs experience scatter data
  const expScoreData = rankings.map((r) => ({
    name: r.candidate.name,
    experience: r.candidate.experience,
    score: r.application.final_score,
    skills: r.application.skill_score
  }));

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              Recruitment & NLP Analytics
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              Data Visualizations
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Statistical breakdown of candidate match distributions, skill frequencies, and application throughput
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors shrink-0"
        >
          <Printer className="w-4 h-4 text-slate-500" />
          <span>Print / Export Report</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Average Match Score</div>
          <div className="text-2xl font-black text-blue-700">{stats.averageScore}%</div>
          <div className="text-[11px] text-slate-400 mt-1">Weighted NLP calculation</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Highest Match Score</div>
          <div className="text-2xl font-black text-emerald-700">{stats.highestScore}%</div>
          <div className="text-[11px] text-slate-400 mt-1">Top candidate match</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Shortlist Conversion</div>
          <div className="text-2xl font-black text-indigo-700">
            {stats.totalCandidates > 0
              ? Math.round((stats.shortlistedCount / stats.totalCandidates) * 100)
              : 0}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {stats.shortlistedCount} shortlisted of {stats.totalCandidates}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Total Evaluated</div>
          <div className="text-2xl font-black text-slate-900">{stats.totalApplications}</div>
          <div className="text-[11px] text-slate-400 mt-1">Across {stats.totalJobs} job roles</div>
        </div>
      </div>

      {/* Charts Grid 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Score Range Distribution</h3>
              <p className="text-xs text-slate-500">Number of candidate resumes grouped by final matching score bracket</p>
            </div>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  formatter={(value: any) => [`${value} Candidates`, 'Count']}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '12px', border: 'none' }}
                  itemStyle={{ color: '#60A5FA' }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Status Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Candidate Pipeline Status</h3>
              <p className="text-xs text-slate-500">Shortlisted vs. Pending vs. Rejected candidate volume</p>
            </div>
            <PieIcon className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {stats.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${value} Candidate(s)`, 'Total']}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '12px', border: 'none' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Grid 2: Top Skills In Applicant Pool */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Most Frequent Technical Skills</h3>
            <p className="text-xs text-slate-500">Skill frequency extracted across all parsed resumes in SQLite</p>
          </div>
          <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded">
            Ontology Parser
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.topSkillsFrequency.slice(0, 10)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis dataKey="skill" type="category" tick={{ fontSize: 11, fill: '#334155' }} width={80} />
              <Tooltip 
                formatter={(value: any) => [`${value} Resumes`, 'Frequency']}
                contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', fontSize: '12px', border: 'none' }}
                itemStyle={{ color: '#818CF8' }}
              />
              <Bar dataKey="count" fill="#6366F1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
