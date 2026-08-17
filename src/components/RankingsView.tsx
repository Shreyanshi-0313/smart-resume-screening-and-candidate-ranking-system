import React, { useState, useMemo } from 'react';
import { 
  Award, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  GitCompare, 
  SlidersHorizontal,
  FileSpreadsheet,
  Sparkles,
  ArrowUpDown,
  Check,
  X
} from 'lucide-react';
import { Job, RankedCandidate, ApplicationStatus } from '../types';

interface RankingsViewProps {
  activeJob: Job | undefined;
  rankings: RankedCandidate[];
  onSelectCandidate: (id: string) => void;
  onUpdateStatus: (candidateId: string, status: ApplicationStatus) => Promise<void>;
  selectedCandidateIds: string[];
  onToggleCompareCandidate: (id: string) => void;
  onOpenCompareModal: () => void;
}

export const RankingsView: React.FC<RankingsViewProps> = ({
  activeJob,
  rankings,
  onSelectCandidate,
  onUpdateStatus,
  selectedCandidateIds,
  onToggleCompareCandidate,
  onOpenCompareModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState<'all' | '80' | '70' | '60'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Pending' | 'Shortlisted' | 'Rejected'>('all');
  const [sortBy, setSortBy] = useState<'final' | 'skill' | 'similarity' | 'experience'>('final');

  // Filter and sort candidates
  const filteredRankings = useMemo(() => {
    return rankings
      .filter((item) => {
        // Search query check (name or skills)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = item.candidate.name.toLowerCase().includes(q);
          const skillMatch = item.candidate.skills.some((s) => s.toLowerCase().includes(q));
          const eduMatch = item.candidate.education.toLowerCase().includes(q);
          if (!nameMatch && !skillMatch && !eduMatch) return false;
        }

        // Score filter check
        if (scoreFilter === '80' && item.application.final_score < 80) return false;
        if (scoreFilter === '70' && item.application.final_score < 70) return false;
        if (scoreFilter === '60' && item.application.final_score < 60) return false;

        // Status filter check
        if (statusFilter !== 'all' && item.application.status !== statusFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'skill') return b.application.skill_score - a.application.skill_score;
        if (sortBy === 'similarity') return b.application.similarity_score - a.application.similarity_score;
        if (sortBy === 'experience') return b.application.experience_score - a.application.experience_score;
        return b.application.final_score - a.application.final_score;
      });
  }, [rankings, searchQuery, scoreFilter, statusFilter, sortBy]);

  const getMatchBadge = (score: number) => {
    if (score >= 90) return { label: 'Excellent Match', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (score >= 80) return { label: 'Very Good Match', bg: 'bg-blue-100 text-blue-800 border-blue-300' };
    if (score >= 70) return { label: 'Good Match', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
    if (score >= 60) return { label: 'Fair Match', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: 'Low Match', bg: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  return (
    <div className="space-y-5">
      {/* Header bar with Active Job info */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              Candidate Leaderboard & Rankings
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
              {filteredRankings.length} evaluated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Role: <strong className="text-slate-700 font-semibold">{activeJob?.title}</strong> ({activeJob?.company}) • Minimum Experience: {activeJob?.experience} yrs
          </p>
        </div>

        {/* Selected compare floating action */}
        {selectedCandidateIds.length > 0 && (
          <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2 text-xs font-semibold text-indigo-900">
            <GitCompare className="w-4 h-4 text-indigo-600" />
            <span>{selectedCandidateIds.length} candidate(s) selected</span>
            <button
              id="rankings-compare-selected-btn"
              onClick={onOpenCompareModal}
              className="ml-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs"
            >
              Compare Selected
            </button>
          </div>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="rankings-search-input"
            type="text"
            placeholder="Search by candidate name or skill (e.g. Python)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start md:justify-end">
          {/* Score Threshold Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-medium text-slate-500">Score:</span>
            <select
              id="rankings-score-filter"
              value={scoreFilter}
              onChange={(e: any) => setScoreFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer text-xs"
            >
              <option value="all">All Scores</option>
              <option value="80">80% and above</option>
              <option value="70">70% and above</option>
              <option value="60">60% and above</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
            <span className="text-[11px] font-medium text-slate-500">Status:</span>
            <select
              id="rankings-status-filter"
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Sort Column */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-medium text-slate-500">Sort:</span>
            <select
              id="rankings-sort-by"
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer text-xs"
            >
              <option value="final">Final Score</option>
              <option value="skill">Skill Match (50%)</option>
              <option value="similarity">TF-IDF Sim (30%)</option>
              <option value="experience">Experience (20%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Candidate Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 text-center w-10">
                  <span className="sr-only">Select</span>
                </th>
                <th className="py-3 px-3 text-center w-14">Rank</th>
                <th className="py-3 px-4">Candidate & Background</th>
                <th className="py-3 px-4">Skill Match (50%)</th>
                <th className="py-3 px-4">Similarity (30%)</th>
                <th className="py-3 px-4">Experience (20%)</th>
                <th className="py-3 px-4">Final Score</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRankings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No candidates match the current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRankings.map((item, index) => {
                  const badge = getMatchBadge(item.application.final_score);
                  const isSelected = selectedCandidateIds.includes(item.candidate.id);
                  const actualRank = item.rank || index + 1;

                  return (
                    <tr
                      key={item.candidate.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isSelected ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      {/* Compare Checkbox */}
                      <td className="py-3.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleCompareCandidate(item.candidate.id)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          title="Select to compare"
                        />
                      </td>

                      {/* Rank Badge */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                            actualRank === 1
                              ? 'bg-amber-100 text-amber-800 border border-amber-300 ring-2 ring-amber-200/50'
                              : actualRank === 2
                              ? 'bg-slate-200 text-slate-700 border border-slate-300'
                              : actualRank === 3
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          #{actualRank}
                        </span>
                      </td>

                      {/* Candidate details */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {item.candidate.name}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          🎓 {item.candidate.education}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {item.application.matched_skills.slice(0, 3).map((s) => (
                            <span
                              key={s}
                              className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                            >
                              ✓ {s}
                            </span>
                          ))}
                          {item.application.missing_skills.slice(0, 1).map((s) => (
                            <span
                              key={s}
                              className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200"
                            >
                              ✗ {s}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Skill Match (50%) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                          <span>{item.application.skill_score}%</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            {item.application.matched_skills.length}/{activeJob?.required_skills.length || 4}
                          </span>
                        </div>
                        <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-2 rounded-full"
                            style={{ width: `${Math.min(100, item.application.skill_score)}%` }}
                          />
                        </div>
                      </td>

                      {/* TF-IDF Cosine Similarity (30%) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                          <span>{item.application.similarity_score}%</span>
                        </div>
                        <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${Math.min(100, item.application.similarity_score)}%` }}
                          />
                        </div>
                      </td>

                      {/* Experience Match (20%) */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                          <span>{item.application.experience_score}%</span>
                          <span className="text-[10px] text-slate-500">
                            {item.candidate.experience}y
                          </span>
                        </div>
                        <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-amber-500 h-2 rounded-full"
                            style={{ width: `${Math.min(100, item.application.experience_score)}%` }}
                          />
                        </div>
                      </td>

                      {/* Final Weighted Score */}
                      <td className="py-3.5 px-4">
                        <div className="text-base font-extrabold text-blue-700">
                          {item.application.final_score}%
                        </div>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border mt-0.5 ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            item.application.status === 'Shortlisted'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : item.application.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {item.application.status === 'Shortlisted' && <Check className="w-3 h-3 text-emerald-600" />}
                          {item.application.status === 'Rejected' && <X className="w-3 h-3 text-rose-600" />}
                          {item.application.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Inspect Modal Trigger */}
                          <button
                            id={`rankings-view-cand-${item.candidate.id}`}
                            onClick={() => onSelectCandidate(item.candidate.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors"
                            title="View Full Profile & Match Breakdown"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Quick Shortlist Button */}
                          <button
                            id={`rankings-shortlist-${item.candidate.id}`}
                            onClick={() => onUpdateStatus(item.candidate.id, 'Shortlisted')}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              item.application.status === 'Shortlisted'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border-slate-200'
                            }`}
                            title="Shortlist Candidate"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>

                          {/* Quick Reject Button */}
                          <button
                            id={`rankings-reject-${item.candidate.id}`}
                            onClick={() => onUpdateStatus(item.candidate.id, 'Rejected')}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              item.application.status === 'Rejected'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50 border-slate-200'
                            }`}
                            title="Reject Candidate"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
