import React, { useState, useEffect, useCallback } from 'react';
import { Job, Candidate, RankedCandidate, AnalyticsStats, ApplicationStatus, AdminUser, ScoringWeights } from './types';
import { api } from './services/api';
import { Header } from './components/Header';
import { Sidebar, NavTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { JobsView } from './components/JobsView';
import { UploadView } from './components/UploadView';
import { RankingsView } from './components/RankingsView';
import { AnalyticsView } from './components/AnalyticsView';
import { VivaGuideView } from './components/VivaGuideView';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import { CompareModal } from './components/CompareModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminPanelView } from './components/AdminPanelView';
import { Loader2 } from 'lucide-react';

export function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeJobId, setActiveJobId] = useState<string>('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [rankings, setRankings] = useState<RankedCandidate[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  
  // Admin & Weights state
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('smarthire_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState(false);
  const [scoringWeights, setScoringWeights] = useState<ScoringWeights>({
    skillWeight: 50,
    similarityWeight: 30,
    experienceWeight: 20
  });

  // Loading & Action states
  const [loading, setLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  
  // Modal states
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Load all initial state from backend
  const loadData = useCallback(async (jobIdToSelect?: string) => {
    try {
      const [fetchedJobs, fetchedCandidates, fetchedAnalytics, fetchedWeights] = await Promise.all([
        api.getJobs(),
        api.getCandidates(),
        api.getAnalytics(),
        api.getWeights().catch(() => ({ skillWeight: 50, similarityWeight: 30, experienceWeight: 20 }))
      ]);

      setJobs(fetchedJobs);
      setCandidates(fetchedCandidates);
      setAnalytics(fetchedAnalytics);
      if (fetchedWeights) {
        setScoringWeights(fetchedWeights);
      }

      const targetJobId = jobIdToSelect || (fetchedJobs.length > 0 ? (activeJobId && fetchedJobs.some(j => j.id === activeJobId) ? activeJobId : fetchedJobs[0].id) : '');
      setActiveJobId(targetJobId);

      if (targetJobId) {
        const fetchedRankings = await api.getRankings(targetJobId);
        setRankings(fetchedRankings);
      }
    } catch (err) {
      console.error('Failed to load application data:', err);
    } finally {
      setLoading(false);
    }
  }, [activeJobId]);

  useEffect(() => {
    loadData();
  }, []);

  // Handle active job switch
  const handleSelectJob = async (jobId: string) => {
    setActiveJobId(jobId);
    try {
      const fetchedRankings = await api.getRankings(jobId);
      setRankings(fetchedRankings);
    } catch (err) {
      console.error('Failed to fetch job rankings:', err);
    }
  };

  // Create Job
  const handleCreateJob = async (jobData: Omit<Job, 'id' | 'created_at'>) => {
    const newJob = await api.createJob(jobData);
    await loadData(newJob.id);
  };

  // Delete Job
  const handleDeleteJob = async (jobId: string) => {
    await api.deleteJob(jobId);
    await loadData();
  };

  // Update candidate recruitment status
  const handleUpdateStatus = async (candidateId: string, status: ApplicationStatus) => {
    if (!activeJobId) return;
    await api.updateCandidateStatus(candidateId, activeJobId, status);
    
    // Refresh local rankings and analytics
    const [fetchedRankings, fetchedAnalytics] = await Promise.all([
      api.getRankings(activeJobId),
      api.getAnalytics()
    ]);
    setRankings(fetchedRankings);
    setAnalytics(fetchedAnalytics);
  };

  // Admin Login
  const handleAdminLoginSuccess = (user: AdminUser) => {
    setAdminUser(user);
    try {
      localStorage.setItem('smarthire_admin_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    setIsAdminAuthModalOpen(false);
  };

  // Admin Logout
  const handleAdminLogout = () => {
    setAdminUser(null);
    try {
      localStorage.removeItem('smarthire_admin_user');
    } catch (e) {
      console.error(e);
    }
  };

  // Weight Update handler
  const handleWeightsUpdated = async (newWeights: ScoringWeights) => {
    setScoringWeights(newWeights);
    // Reload rankings for currently active job
    if (activeJobId) {
      const fetchedRankings = await api.getRankings(activeJobId);
      setRankings(fetchedRankings);
    }
  };

  // Reset / Seed demo data
  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      await api.seedDemoData();
      await loadData();
    } catch (err) {
      console.error('Failed to seed demo data:', err);
    } finally {
      setIsResetting(false);
    }
  };

  // Compare candidates toggle
  const handleToggleCompareCandidate = (id: string) => {
    setSelectedCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Active Job object
  const activeJob = jobs.find((j) => j.id === activeJobId) || jobs[0];

  // Inspect candidate object
  const inspectedCandidateItem = rankings.find((r) => r.candidate.id === selectedCandidateId);

  // Compare candidates list
  const comparedCandidates = rankings.filter((r) => selectedCompareIds.includes(r.candidate.id));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-3">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <div className="text-sm font-semibold tracking-wide">
          Loading Smart Resume Screening Engine...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-900 font-sans antialiased">
      {/* Top Header */}
      <Header
        jobs={jobs}
        activeJobId={activeJobId}
        onSelectJob={handleSelectJob}
        onResetDemo={handleResetDemo}
        onOpenVivaGuide={() => setCurrentTab('viva')}
        isResetting={isResetting}
        adminUser={adminUser}
        onOpenAdminAuth={() => setIsAdminAuthModalOpen(true)}
        onOpenAdminPanel={() => setCurrentTab('admin')}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Navigation */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          candidateCount={candidates.length}
          jobCount={jobs.length}
          adminUser={adminUser}
          scoringWeights={scoringWeights}
          onOpenAuthModal={() => setIsAdminAuthModalOpen(true)}
        />

        {/* Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && (
            <DashboardView
              analytics={analytics}
              activeJob={activeJob}
              topRanked={rankings}
              onNavigate={setCurrentTab}
              onSelectCandidate={(id) => setSelectedCandidateId(id)}
            />
          )}

          {currentTab === 'jobs' && (
            <JobsView
              jobs={jobs}
              activeJobId={activeJobId}
              onSelectActiveJob={handleSelectJob}
              onCreateJob={handleCreateJob}
              onDeleteJob={handleDeleteJob}
              candidateCount={candidates.length}
            />
          )}

          {currentTab === 'upload' && (
            <UploadView
              activeJob={activeJob}
              onUploadSuccess={() => loadData(activeJobId)}
              onNavigate={setCurrentTab}
              onSelectCandidate={(id) => setSelectedCandidateId(id)}
            />
          )}

          {currentTab === 'rankings' && (
            <RankingsView
              activeJob={activeJob}
              rankings={rankings}
              onSelectCandidate={(id) => setSelectedCandidateId(id)}
              onUpdateStatus={handleUpdateStatus}
              selectedCandidateIds={selectedCompareIds}
              onToggleCompareCandidate={handleToggleCompareCandidate}
              onOpenCompareModal={() => setIsCompareModalOpen(true)}
            />
          )}

          {currentTab === 'compare' && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Side-by-Side Candidate Comparison</h2>
                  <p className="text-xs text-slate-500">
                    Select 2 or more candidates from the Candidate Rankings table to compare them side by side
                  </p>
                </div>
                <button
                  onClick={() => setCurrentTab('rankings')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                >
                  Select Candidates in Rankings
                </button>
              </div>

              {comparedCandidates.length > 0 ? (
                <CompareModal
                  job={activeJob}
                  candidates={comparedCandidates}
                  onClose={() => setCurrentTab('rankings')}
                  onUpdateStatus={handleUpdateStatus}
                  onRemoveCandidate={(id) => setSelectedCompareIds((prev) => prev.filter((i) => i !== id))}
                />
              ) : (
                <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
                  <p className="text-xs text-slate-500">No candidates currently selected for comparison.</p>
                  <button
                    onClick={() => {
                      if (rankings.length >= 2) {
                        setSelectedCompareIds([rankings[0].candidate.id, rankings[1].candidate.id]);
                      }
                    }}
                    className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Compare Top 2 Ranked Candidates
                  </button>
                </div>
              )}
            </div>
          )}

          {currentTab === 'analytics' && (
            <AnalyticsView
              analytics={analytics}
              activeJob={activeJob}
              rankings={rankings}
            />
          )}

          {currentTab === 'admin' && (
            <AdminPanelView
              adminUser={adminUser}
              onOpenLoginModal={() => setIsAdminAuthModalOpen(true)}
              onWeightsUpdated={handleWeightsUpdated}
              onDataRefreshed={() => loadData(activeJobId)}
              jobs={jobs}
              candidates={candidates}
            />
          )}

          {currentTab === 'viva' && <VivaGuideView />}
        </main>
      </div>

      {/* Candidate Profile / Score Breakdown Modal */}
      {selectedCandidateId && inspectedCandidateItem && (
        <CandidateDetailModal
          candidate={inspectedCandidateItem.candidate}
          application={inspectedCandidateItem.application}
          job={activeJob}
          onClose={() => setSelectedCandidateId(null)}
          onUpdateStatus={handleUpdateStatus}
        />
      )}

      {/* Floating Compare Modal */}
      {isCompareModalOpen && (
        <CompareModal
          job={activeJob}
          candidates={comparedCandidates}
          onClose={() => setIsCompareModalOpen(false)}
          onUpdateStatus={handleUpdateStatus}
          onRemoveCandidate={(id) => setSelectedCompareIds((prev) => prev.filter((i) => i !== id))}
        />
      )}

      {/* Admin Authentication Modal */}
      <AdminAuthModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => setIsAdminAuthModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}

export default App;

