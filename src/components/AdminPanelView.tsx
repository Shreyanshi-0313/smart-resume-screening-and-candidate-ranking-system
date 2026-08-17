import React, { useState, useEffect } from 'react';
import {
  Shield,
  Sliders,
  Briefcase,
  Users,
  History,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Plus,
  RefreshCw,
  Trash2,
  Download,
  Search,
  Filter,
  Check,
  Award,
  Zap,
  LogOut,
  Layers,
  BarChart2,
  Lock,
  ArrowRight,
  Database
} from 'lucide-react';
import { AdminUser, ScoringWeights, SystemAuditLog, Job, RankedCandidate } from '../types';
import { TARGET_JOB_PRESETS, JobPreset } from '../data/jobPresets';
import { api } from '../services/api';

interface AdminPanelViewProps {
  adminUser: AdminUser | null;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  currentJob: Job | null;
  allJobs: Job[];
  rankings: RankedCandidate[];
  onRefreshData: () => void;
  onSelectJob: (job: Job) => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  adminUser,
  onOpenAuthModal,
  onLogout,
  currentJob,
  allJobs,
  rankings,
  onRefreshData,
  onSelectJob
}) => {
  const [activeTab, setActiveTab] = useState<'weights' | 'jobs' | 'candidates' | 'logs'>('weights');
  
  // Weights State
  const [weights, setWeights] = useState<ScoringWeights>({
    skillWeight: 50,
    similarityWeight: 30,
    experienceWeight: 20
  });
  const [savingWeights, setSavingWeights] = useState(false);
  const [weightsMessage, setWeightsMessage] = useState<string | null>(null);

  // Job Presets State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [addingPresetId, setAddingPresetId] = useState<string | null>(null);
  const [presetSuccessMsg, setPresetSuccessMsg] = useState<string | null>(null);

  // Audit Logs State
  const [logs, setLogs] = useState<SystemAuditLog[]>([]);
  const [logFilter, setLogFilter] = useState<string>('all');
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Bulk Candidates State
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  useEffect(() => {
    loadWeights();
    loadAuditLogs();
  }, []);

  const loadWeights = async () => {
    try {
      const data = await api.getWeights();
      setWeights(data);
    } catch (err) {
      console.error('Error fetching weights:', err);
    }
  };

  const loadAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await api.getAuditLogs();
      setLogs(data);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleSaveWeights = async () => {
    const total = weights.skillWeight + weights.similarityWeight + weights.experienceWeight;
    if (total !== 100) {
      alert(`The weights must sum to 100%. Currently they sum to ${total}%.`);
      return;
    }
    setSavingWeights(true);
    setWeightsMessage(null);
    try {
      await api.updateWeights(weights, adminUser?.name || 'Admin');
      setWeightsMessage('Scoring weights updated successfully! All candidates re-screened.');
      onRefreshData();
      loadAuditLogs();
      setTimeout(() => setWeightsMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update weights');
    } finally {
      setSavingWeights(false);
    }
  };

  const applyWeightPreset = (skill: number, sim: number, exp: number) => {
    setWeights({ skillWeight: skill, similarityWeight: sim, experienceWeight: exp });
  };

  const handleAddPresetJob = async (preset: JobPreset) => {
    setAddingPresetId(preset.presetId);
    setPresetSuccessMsg(null);
    try {
      const newJob = await api.addPresetJob(preset.presetId, adminUser?.name || 'Admin');
      setPresetSuccessMsg(`Added "${preset.title}" to active positions!`);
      onRefreshData();
      loadAuditLogs();
      onSelectJob(newJob);
      setTimeout(() => setPresetSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to add preset job');
    } finally {
      setAddingPresetId(null);
    }
  };

  const handleBulkShortlistTop = async (count: number) => {
    if (!currentJob) {
      alert('Please select a job first');
      return;
    }
    const topCandidates = rankings.slice(0, count).map((r) => r.candidate.id);
    if (topCandidates.length === 0) {
      alert('No candidates available to shortlist.');
      return;
    }

    setBulkProcessing(true);
    setBulkMessage(null);
    try {
      const updated = await api.bulkUpdateCandidateStatus(
        topCandidates,
        currentJob.id,
        'Shortlisted',
        adminUser?.name || 'Admin'
      );
      setBulkMessage(`Successfully shortlisted Top ${updated} candidate(s) for ${currentJob.title}!`);
      onRefreshData();
      loadAuditLogs();
      setTimeout(() => setBulkMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Bulk shortlist failed');
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleExportCSV = () => {
    if (!currentJob || rankings.length === 0) {
      alert('No ranking data to export');
      return;
    }
    const headers = ['Rank', 'Candidate Name', 'Email', 'Experience (Yrs)', 'Final Score (%)', 'Skill Score (%)', 'TFIDF Similarity (%)', 'Status', 'Match Level'];
    const rows = rankings.map((r) => [
      r.rank,
      `"${r.candidate.name}"`,
      r.candidate.email,
      r.candidate.experience,
      r.application.final_score,
      r.application.skill_score,
      r.application.similarity_score,
      r.application.status,
      `"${r.application.match_level}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SmartHire_Rankings_${currentJob.title.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePurgeAllCandidates = async () => {
    if (!confirm('Are you sure you want to PURGE ALL candidates from the database? This action will remove all applicant records.')) {
      return;
    }
    setBulkProcessing(true);
    try {
      await api.purgeCandidates(adminUser?.name || 'Admin');
      alert('All candidates have been purged.');
      onRefreshData();
      loadAuditLogs();
    } catch (err: any) {
      alert(err.message || 'Purge failed');
    } finally {
      setBulkProcessing(false);
    }
  };

  const totalWeight = weights.skillWeight + weights.similarityWeight + weights.experienceWeight;
  const isWeightValid = totalWeight === 100;

  // Filter Presets
  const categories = ['All', 'Software Development', 'Data & AI', 'Cloud & DevOps', 'Frontend & Mobile', 'Security & Infrastructure', 'Quality & Systems'];
  const filteredPresets = TARGET_JOB_PRESETS.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.required_skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.company.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'all') return true;
    return log.category === logFilter;
  });

  return (
    <div id="admin-panel-container" className="space-y-6 animate-in fade-in duration-300">
      {/* Admin Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-inner">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Executive Admin & Control Center
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Live System
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Tune the NLP ranking algorithm, manage expanded target job options, execute bulk screening actions, and review full system audit trails.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2.5 rounded-xl self-start md:self-auto">
            {adminUser ? (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow">
                  {adminUser.role === 'Super Admin' ? '👑' : adminUser.role === 'HR Lead' ? '👔' : '💻'}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white">{adminUser.name}</div>
                  <div className="text-[10px] text-indigo-300 font-medium">{adminUser.role}</div>
                </div>
                <button
                  id="admin-logout-btn"
                  onClick={onLogout}
                  title="Log out"
                  className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300">Guest Recruiter Mode</span>
                <button
                  id="admin-open-auth-btn"
                  onClick={onOpenAuthModal}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin Sign In</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-t border-white/10 mt-6 pt-4 overflow-x-auto">
          <button
            id="admin-tab-weights"
            onClick={() => setActiveTab('weights')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'weights'
                ? 'bg-white text-indigo-950 shadow-md'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Algorithm Formula Tuning</span>
          </button>

          <button
            id="admin-tab-jobs"
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'jobs'
                ? 'bg-white text-indigo-950 shadow-md'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Target Job Catalog ({TARGET_JOB_PRESETS.length} Profiles)</span>
          </button>

          <button
            id="admin-tab-candidates"
            onClick={() => setActiveTab('candidates')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'candidates'
                ? 'bg-white text-indigo-950 shadow-md'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Bulk Candidate Actions</span>
          </button>

          <button
            id="admin-tab-logs"
            onClick={() => {
              setActiveTab('logs');
              loadAuditLogs();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'logs'
                ? 'bg-white text-indigo-950 shadow-md'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Audit Trail ({logs.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ALGORITHM FORMULA TUNING */}
      {activeTab === 'weights' && (
        <div id="admin-weights-tab" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tuning Controls */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-indigo-600" />
                    Weighted Scoring Engine Weights
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Adjust the relative importance of each metric. Total must equal 100%.
                  </p>
                </div>
                <div
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                    isWeightValid
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse'
                  }`}
                >
                  <span>Total: {totalWeight}%</span>
                  {isWeightValid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                </div>
              </div>

              {weightsMessage && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{weightsMessage}</span>
                </div>
              )}

              {/* Slider 1: Skill Match */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    1. Skill Match Weight ({weights.skillWeight}%)
                  </span>
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    Exact & Preferred Skills Overlap
                  </span>
                </div>
                <input
                  id="slider-skill-weight"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={weights.skillWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, skillWeight: Number(e.target.value) })
                  }
                  className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <p className="text-[11px] text-slate-500">
                  Measures matched required skills against candidate resume competencies.
                </p>
              </div>

              {/* Slider 2: Semantic Similarity */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    2. TF-IDF & Cosine Similarity Weight ({weights.similarityWeight}%)
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    Contextual NLP Vector Match
                  </span>
                </div>
                <input
                  id="slider-sim-weight"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={weights.similarityWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, similarityWeight: Number(e.target.value) })
                  }
                  className="w-full h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <p className="text-[11px] text-slate-500">
                  Calculates contextual similarity between the complete job description and the raw resume text.
                </p>
              </div>

              {/* Slider 3: Experience */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                    3. Experience Match Weight ({weights.experienceWeight}%)
                  </span>
                  <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                    Years of Experience Alignment
                  </span>
                </div>
                <input
                  id="slider-exp-weight"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={weights.experienceWeight}
                  onChange={(e) =>
                    setWeights({ ...weights, experienceWeight: Number(e.target.value) })
                  }
                  className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
                <p className="text-[11px] text-slate-500">
                  Compares candidate career tenure against the target job minimum experience.
                </p>
              </div>

              {/* Preset Shortcuts */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700">Quick Formula Presets</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => applyWeightPreset(50, 30, 20)}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50 text-left transition-all text-xs cursor-pointer group"
                  >
                    <div className="font-bold text-slate-800 group-hover:text-indigo-900">Academic Standard</div>
                    <div className="text-[10px] text-slate-500">50% / 30% / 20%</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyWeightPreset(70, 20, 10)}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50 text-left transition-all text-xs cursor-pointer group"
                  >
                    <div className="font-bold text-slate-800 group-hover:text-indigo-900">Skills Dominant</div>
                    <div className="text-[10px] text-slate-500">70% / 20% / 10%</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyWeightPreset(35, 45, 20)}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50 text-left transition-all text-xs cursor-pointer group"
                  >
                    <div className="font-bold text-slate-800 group-hover:text-indigo-900">Semantic Focused</div>
                    <div className="text-[10px] text-slate-500">35% / 45% / 20%</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyWeightPreset(30, 30, 40)}
                    className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-white hover:bg-indigo-50 text-left transition-all text-xs cursor-pointer group"
                  >
                    <div className="font-bold text-slate-800 group-hover:text-indigo-900">Senior Role</div>
                    <div className="text-[10px] text-slate-500">30% / 30% / 40%</div>
                  </button>
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  id="save-weights-btn"
                  onClick={handleSaveWeights}
                  disabled={!isWeightValid || savingWeights}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${savingWeights ? 'animate-spin' : ''}`} />
                  <span>{savingWeights ? 'Recalculating...' : 'Apply & Re-Screen All Candidates'}</span>
                </button>
                <span className="text-[11px] text-slate-400">
                  Updates persist immediately to local database store.
                </span>
              </div>
            </div>

            {/* Formula Explanation Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-indigo-300">
                  <Sparkles className="w-5 h-5" />
                  <h4 className="text-sm font-bold tracking-tight">
                    Deterministic NLP Scoring Formula
                  </h4>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700/60 font-mono text-xs text-indigo-200 leading-relaxed">
                  Final Score =
                  <br />
                  <span className="text-indigo-400">(Skill Match × {(weights.skillWeight / 100).toFixed(2)})</span> +
                  <br />
                  <span className="text-emerald-400">(TF-IDF Cosine × {(weights.similarityWeight / 100).toFixed(2)})</span> +
                  <br />
                  <span className="text-amber-400">(Experience × {(weights.experienceWeight / 100).toFixed(2)})</span>
                </div>

                <div className="space-y-2.5 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Explainability Guarantee:</strong> Unlike black-box neural ranking, this system generates mathematical proof for every candidate rank.
                  </p>
                  <p>
                    <strong className="text-white">Academic Defense / Viva Ready:</strong> Any panel member can audit the exact contribution of extracted keywords and vector cosine values.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-indigo-950/60 rounded-xl border border-indigo-800/50 text-[11px] text-indigo-300">
                Active Candidates in System: <strong className="text-white">{rankings.length}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TARGET JOB CATALOG */}
      {activeTab === 'jobs' && (
        <div id="admin-jobs-tab" className="space-y-6">
          {presetSuccessMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{presetSuccessMsg}</span>
            </div>
          )}

          {/* Search and Category Filters */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="search-job-presets"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search presets by role or skill..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-800"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Presets Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.map((preset) => {
              const isAlreadyLoaded = allJobs.some(
                (j) => j.title.toLowerCase() === preset.title.toLowerCase()
              );
              const isAdding = addingPresetId === preset.presetId;

              return (
                <div
                  key={preset.presetId}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{preset.icon}</span>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">
                            {preset.title}
                          </h4>
                          <span className="text-[11px] text-slate-500">{preset.company}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-semibold rounded-md border border-slate-200 shrink-0">
                        {preset.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {preset.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {preset.required_skills.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md text-[10px] font-semibold"
                        >
                          {s}
                        </span>
                      ))}
                      {preset.required_skills.length > 4 && (
                        <span className="px-1.5 py-0.5 text-slate-400 text-[10px]">
                          +{preset.required_skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Min Exp: <strong className="text-slate-800">{preset.experience} yrs</strong>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAddPresetJob(preset)}
                      disabled={isAdding}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isAlreadyLoaded
                          ? 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                      }`}
                    >
                      {isAdding ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : isAlreadyLoaded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Add Again</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Load Position</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BULK CANDIDATE ACTIONS */}
      {activeTab === 'candidates' && (
        <div id="admin-candidates-tab" className="space-y-6">
          {bulkMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{bulkMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Quick Bulk Shortlist Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">1-Click Fast Track Shortlist</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Instantly mark highest-scoring candidates as Shortlisted for the current position ({currentJob?.title || 'No job selected'}).
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleBulkShortlistTop(3)}
                  disabled={bulkProcessing || !currentJob}
                  className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Shortlist Top 3 Candidates</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBulkShortlistTop(5)}
                  disabled={bulkProcessing || !currentJob}
                  className="w-full py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Shortlist Top 5 Candidates</span>
                </button>
              </div>
            </div>

            {/* Export Reports Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Export Screening Matrix</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Download candidate rankings, similarity scores, and skill overlap details into a structured CSV file for hiring reports.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={rankings.length === 0}
                  className="w-full py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV Report ({rankings.length} applicants)</span>
                </button>
              </div>
            </div>

            {/* Reset / Purge Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Data Cleanup & Reset</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Purge all uploaded resumes and candidates to start a clean benchmark demo session.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handlePurgeAllCandidates}
                  disabled={bulkProcessing}
                  className="w-full py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Purge All Candidates</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div id="admin-logs-tab" className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                Security & Screening Audit Trail
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Transparent activity log of role logins, formula updates, candidate status changes, and position creations.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Categories</option>
                <option value="auth">Authentication</option>
                <option value="weights">Scoring Weights</option>
                <option value="jobs">Job Positions</option>
                <option value="candidates">Candidates</option>
                <option value="system">System</option>
              </select>

              <button
                onClick={loadAuditLogs}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 transition-colors cursor-pointer"
                title="Refresh logs"
              >
                <RefreshCw className={`w-4 h-4 ${loadingLogs ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No audit logs found for this filter.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="p-3.5 hover:bg-slate-50 flex items-center justify-between gap-4 text-xs transition-colors">
                  <div className="flex items-start gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mt-0.5 shrink-0 ${
                        log.category === 'auth'
                          ? 'bg-purple-100 text-purple-700'
                          : log.category === 'weights'
                          ? 'bg-indigo-100 text-indigo-700'
                          : log.category === 'jobs'
                          ? 'bg-blue-100 text-blue-700'
                          : log.category === 'candidates'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {log.category}
                    </span>
                    <div>
                      <div className="font-bold text-slate-800">{log.action}</div>
                      <div className="text-slate-600 text-[11px] mt-0.5">{log.details}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-semibold text-slate-700 text-[11px]">{log.user}</div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
