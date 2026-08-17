import React from 'react';
import { 
  X, 
  GitCompare, 
  Check, 
  Award, 
  GraduationCap, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Briefcase
} from 'lucide-react';
import { Job, RankedCandidate, ApplicationStatus } from '../types';

interface CompareModalProps {
  job: Job | undefined;
  candidates: RankedCandidate[];
  onClose: () => void;
  onUpdateStatus: (candidateId: string, status: ApplicationStatus) => Promise<void>;
  onRemoveCandidate: (candidateId: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  job,
  candidates,
  onClose,
  onUpdateStatus,
  onRemoveCandidate
}) => {
  if (!job || candidates.length === 0) return null;

  // Collect all unique skills across required skills and candidate skills
  const allComparedSkills = Array.from(
    new Set([
      ...job.required_skills,
      ...(job.preferred_skills || []),
      ...candidates.flatMap((c) => c.candidate.skills)
    ])
  ).sort();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-slate-200 my-8 max-h-[90vh] flex flex-col justify-between">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <GitCompare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Side-by-Side Candidate Comparison
                </h3>
                <p className="text-xs text-slate-500">
                  Comparing {candidates.length} candidates for position: <strong className="text-slate-700">{job.title}</strong>
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable comparison grid */}
        <div className="overflow-x-auto flex-1 pb-4">
          <table className="w-full text-xs text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="p-3 bg-slate-50 font-bold text-slate-700 w-44 sticky left-0 z-10">
                  Candidate Profile
                </th>
                {candidates.map((c) => (
                  <th key={c.candidate.id} className="p-3 bg-slate-50 font-bold text-slate-900 text-center min-w-[200px]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{c.candidate.name}</span>
                      <button
                        onClick={() => onRemoveCandidate(c.candidate.id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove from comparison"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                      Rank #{c.rank}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* Final Score Row */}
              <tr className="bg-blue-50/30">
                <td className="p-3 font-bold text-slate-800 sticky left-0 bg-blue-50/30">
                  Final Weighted Score
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center">
                    <span className="text-xl font-extrabold text-blue-700">
                      {c.application.final_score}%
                    </span>
                  </td>
                ))}
              </tr>

              {/* Skill Match (50%) */}
              <tr>
                <td className="p-3 font-semibold text-slate-700 sticky left-0 bg-white">
                  Skill Match (50%)
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center">
                    <div className="font-bold text-emerald-700">{c.application.skill_score}%</div>
                    <div className="text-[10px] text-slate-500">
                      {c.application.matched_skills.length} matched
                    </div>
                  </td>
                ))}
              </tr>

              {/* TF-IDF Similarity (30%) */}
              <tr>
                <td className="p-3 font-semibold text-slate-700 sticky left-0 bg-white">
                  TF-IDF Cosine Sim (30%)
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center">
                    <div className="font-bold text-blue-700">{c.application.similarity_score}%</div>
                  </td>
                ))}
              </tr>

              {/* Experience Match (20%) */}
              <tr>
                <td className="p-3 font-semibold text-slate-700 sticky left-0 bg-white">
                  Experience Match (20%)
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center">
                    <div className="font-bold text-amber-700">{c.application.experience_score}%</div>
                    <div className="text-[10px] text-slate-500">
                      {c.candidate.experience} yrs / {job.experience} yrs req
                    </div>
                  </td>
                ))}
              </tr>

              {/* Education */}
              <tr>
                <td className="p-3 font-semibold text-slate-700 sticky left-0 bg-white">
                  Education Background
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center text-slate-700">
                    {c.candidate.education}
                  </td>
                ))}
              </tr>

              {/* Application Status */}
              <tr>
                <td className="p-3 font-semibold text-slate-700 sticky left-0 bg-white">
                  Recruitment Status
                </td>
                {candidates.map((c) => (
                  <td key={c.candidate.id} className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onUpdateStatus(c.candidate.id, 'Shortlisted')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          c.application.status === 'Shortlisted'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-emerald-50'
                        }`}
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => onUpdateStatus(c.candidate.id, 'Rejected')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          c.application.status === 'Rejected'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-rose-50'
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Skills Presence Matrix */}
              <tr className="bg-slate-50">
                <td colSpan={candidates.length + 1} className="p-2.5 font-bold text-slate-900 text-xs">
                  Detailed Skill Coverage Matrix
                </td>
              </tr>

              {allComparedSkills.slice(0, 15).map((skill) => {
                const isRequired = job.required_skills.some(
                  (s) => s.toLowerCase() === skill.toLowerCase()
                );
                return (
                  <tr key={skill} className="hover:bg-slate-50/50">
                    <td className="p-2.5 font-medium text-slate-700 sticky left-0 bg-white">
                      <div className="flex items-center gap-1.5">
                        <span>{skill}</span>
                        {isRequired && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                            Required
                          </span>
                        )}
                      </div>
                    </td>
                    {candidates.map((c) => {
                      const hasSkill = c.candidate.skills.some(
                        (s) => s.toLowerCase() === skill.toLowerCase()
                      );
                      return (
                        <td key={c.candidate.id} className="p-2.5 text-center">
                          {hasSkill ? (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-400">
                              –
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
