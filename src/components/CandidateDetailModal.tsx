import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  GraduationCap, 
  Clock, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Award, 
  BookOpen, 
  HelpCircle,
  Check,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { Job, Candidate, Application, ApplicationStatus } from '../types';
import { api } from '../services/api';

interface CandidateDetailModalProps {
  candidate: Candidate;
  application: Application | undefined;
  job: Job | undefined;
  onClose: () => void;
  onUpdateStatus: (candidateId: string, status: ApplicationStatus) => Promise<void>;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  candidate,
  application,
  job,
  onClose,
  onUpdateStatus
}) => {
  const [activeTab, setActiveTab] = useState<'match' | 'resume' | 'ai'>('match');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState<{
    aiExecutiveSummary?: string;
    interviewQuestions?: string[];
    vivaNote?: string;
  } | null>(null);

  if (!application || !job) return null;

  const getMatchBadge = (score: number) => {
    if (score >= 90) return { label: 'Excellent Match', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    if (score >= 80) return { label: 'Very Good Match', bg: 'bg-blue-100 text-blue-800 border-blue-300' };
    if (score >= 70) return { label: 'Good Match', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
    if (score >= 60) return { label: 'Fair Match', bg: 'bg-amber-100 text-amber-800 border-amber-300' };
    return { label: 'Low Match', bg: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  const badge = getMatchBadge(application.final_score);

  const handleGenerateAI = async () => {
    setAiLoading(true);
    try {
      const result = await api.analyzeWithAI({
        candidateName: candidate.name,
        resumeText: candidate.resume_text,
        jobTitle: job.title,
        jobDescription: job.description,
        matchedSkills: application.matched_skills,
        missingSkills: application.missing_skills
      });
      setAiData(result);
    } catch (err) {
      console.error('AI generation error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 my-8">
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-xl font-bold text-slate-900">{candidate.name}</h3>
              <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${badge.bg}`}>
                {badge.label} • {application.final_score}%
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {candidate.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {candidate.phone}
              </span>
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                {candidate.education}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Status Change Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                id="modal-shortlist-btn"
                onClick={() => onUpdateStatus(candidate.id, 'Shortlisted')}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
                  application.status === 'Shortlisted'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Shortlist</span>
              </button>
              <button
                id="modal-reject-btn"
                onClick={() => onUpdateStatus(candidate.id, 'Rejected')}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
                  application.status === 'Rejected'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-rose-700'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-5 gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveTab('match')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'match'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Score Breakdown & Explanation</span>
          </button>
          <button
            onClick={() => setActiveTab('resume')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'resume'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Parsed Resume Content</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('ai');
              if (!aiData && !aiLoading) handleGenerateAI();
            }}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'ai'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>AI Interview Questions & Viva Note</span>
          </button>
        </div>

        {/* Tab 1: Match & Formulas Breakdown */}
        {activeTab === 'match' && (
          <div className="space-y-5">
            {/* Score Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Pillar 1: Skill Match */}
              <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
                  1. Skill Match (50%)
                </div>
                <div className="text-xl font-black text-emerald-700">
                  {application.skill_score}%
                </div>
                <div className="text-[11px] text-emerald-900 mt-1">
                  Matched {application.matched_skills.length} / {job.required_skills.length} required
                </div>
              </div>

              {/* Pillar 2: TF-IDF Similarity */}
              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200">
                <div className="text-[11px] font-bold text-blue-800 uppercase tracking-wider mb-1">
                  2. Cosine Sim (30%)
                </div>
                <div className="text-xl font-black text-blue-700">
                  {application.similarity_score}%
                </div>
                <div className="text-[11px] text-blue-900 mt-1">
                  TF-IDF contextual vector overlap
                </div>
              </div>

              {/* Pillar 3: Experience */}
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider mb-1">
                  3. Experience (20%)
                </div>
                <div className="text-xl font-black text-amber-700">
                  {application.experience_score}%
                </div>
                <div className="text-[11px] text-amber-900 mt-1">
                  {candidate.experience} yrs / {job.experience} yrs req
                </div>
              </div>

              {/* Final Score */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm">
                <div className="text-[11px] font-bold text-blue-100 uppercase tracking-wider mb-1">
                  Final Weighted Score
                </div>
                <div className="text-2xl font-black">
                  {application.final_score}%
                </div>
                <div className="text-[10px] text-blue-100 font-mono mt-1">
                  (S×0.5 + Sim×0.3 + E×0.2)
                </div>
              </div>
            </div>

            {/* Matched vs Missing Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Matched Skills */}
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40">
                <div className="text-xs font-bold text-emerald-900 mb-2 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Matched Skills ({application.matched_skills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {application.matched_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300"
                    >
                      ✓ {s}
                    </span>
                  ))}
                  {application.matched_skills.length === 0 && (
                    <span className="text-xs text-slate-400 italic">No matching skills detected</span>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40">
                <div className="text-xs font-bold text-rose-900 mb-2 flex items-center gap-1.5">
                  <X className="w-4 h-4 text-rose-600" />
                  <span>Missing Required Skills ({application.missing_skills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {application.missing_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300"
                    >
                      ✗ {s}
                    </span>
                  ))}
                  {application.missing_skills.length === 0 && (
                    <span className="text-xs text-emerald-700 font-semibold">
                      ✓ All required skills matched!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Match Explanation Box (Mandatory feature from prompt) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Why This Candidate Scored {application.final_score}% (Match Explanation):</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                {application.explanation.map((exp, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {exp}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Resume Raw Text */}
        {activeTab === 'resume' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Source File: <strong>{candidate.resume_filename}</strong></span>
              <span>Detected Skills Count: <strong>{candidate.skills.length}</strong></span>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 text-slate-200 font-mono text-xs max-h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-800">
              {candidate.resume_text}
            </div>
          </div>
        )}

        {/* Tab 3: AI Interview Questions & Viva Note */}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            {aiLoading ? (
              <div className="p-12 text-center text-slate-500 space-y-3">
                <Sparkles className="w-8 h-8 text-purple-600 animate-spin mx-auto" />
                <p className="text-xs font-semibold">Generating tailored technical interview questions based on matched skills...</p>
              </div>
            ) : aiData ? (
              <div className="space-y-4">
                {/* Executive Summary */}
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200">
                  <div className="text-xs font-bold text-purple-900 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>AI Executive Assessment:</span>
                  </div>
                  <p className="text-xs text-purple-950 leading-relaxed">
                    {aiData.aiExecutiveSummary}
                  </p>
                </div>

                {/* Interview Questions */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    <span>Recommended Interview Questions for Candidate:</span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {aiData.interviewQuestions?.map((q, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed flex items-start gap-2">
                        <span className="font-bold text-blue-600 shrink-0">Q{idx + 1}.</span>
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Viva Defense Note */}
                {aiData.vivaNote && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{aiData.vivaNote}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <button
                  onClick={handleGenerateAI}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  Generate Interview Questions with AI
                </button>
              </div>
            )}
          </div>
        )}

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="font-mono text-[11px]">ID: {candidate.id}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
