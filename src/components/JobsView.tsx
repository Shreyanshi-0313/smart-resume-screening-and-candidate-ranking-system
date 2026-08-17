import React, { useState } from 'react';
import { 
  PlusCircle, 
  Briefcase, 
  Trash2, 
  CheckCircle, 
  Sparkles, 
  Users, 
  Clock, 
  Tag, 
  AlertCircle,
  X,
  FileCode,
  Layers,
  Search,
  Check
} from 'lucide-react';
import { Job } from '../types';
import { PREDEFINED_SKILLS, canonicalSkillName } from '../services/nlpEngine';
import { TARGET_JOB_PRESETS, JobPreset } from '../data/jobPresets';

interface JobsViewProps {
  jobs: Job[];
  activeJobId: string;
  onSelectActiveJob: (id: string) => void;
  onCreateJob: (jobData: Omit<Job, 'id' | 'created_at'>) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  candidateCount: number;
}

export const JobsView: React.FC<JobsViewProps> = ({
  jobs,
  activeJobId,
  onSelectActiveJob,
  onCreateJob,
  onDeleteJob,
  candidateCount
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [presetSearch, setPresetSearch] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState('Software Development');
  const [department, setDepartment] = useState('Engineering');
  const [experience, setExperience] = useState(2);
  const [description, setDescription] = useState('');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['Python', 'Flask', 'SQL', 'Git']);
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('');
  const [preferredSkills, setPreferredSkills] = useState<string[]>(['AWS', 'Docker', 'REST API']);

  // Pre-fill templates from target job presets
  const handleLoadPresetToForm = (preset: JobPreset) => {
    setTitle(preset.title);
    setCompany(preset.company);
    setCategory(preset.category);
    setDepartment(preset.department || 'Engineering');
    setExperience(preset.experience);
    setRequiredSkills([...preset.required_skills]);
    setPreferredSkills([...preset.preferred_skills]);
    setDescription(preset.description);
  };

  const handleQuickAddPreset = async (preset: JobPreset) => {
    try {
      setIsSubmitting(true);
      await onCreateJob({
        title: preset.title,
        company: preset.company,
        category: preset.category,
        department: preset.department,
        required_skills: preset.required_skills,
        preferred_skills: preset.preferred_skills,
        experience: preset.experience,
        description: preset.description
      });
    } catch (err: any) {
      alert(err.message || 'Failed to add preset');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddRequiredSkill = (skillToAdd: string) => {
    const trimmed = canonicalSkillName(skillToAdd.trim());
    if (trimmed && !requiredSkills.includes(trimmed)) {
      setRequiredSkills([...requiredSkills, trimmed]);
    }
    setRequiredSkillsInput('');
  };

  const handleRemoveRequiredSkill = (skillToRemove: string) => {
    setRequiredSkills(requiredSkills.filter((s) => s !== skillToRemove));
  };

  const handleAddPreferredSkill = (skillToAdd: string) => {
    const trimmed = canonicalSkillName(skillToAdd.trim());
    if (trimmed && !preferredSkills.includes(trimmed)) {
      setPreferredSkills([...preferredSkills, trimmed]);
    }
    setPreferredSkillsInput('');
  };

  const handleRemovePreferredSkill = (skillToRemove: string) => {
    setPreferredSkills(preferredSkills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Job title is required');
      return;
    }
    if (!description.trim()) {
      setError('Job description is required');
      return;
    }
    if (requiredSkills.length === 0) {
      setError('Please add at least one required skill');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onCreateJob({
        title: title.trim(),
        company: company.trim() || 'Company',
        required_skills: requiredSkills,
        preferred_skills: preferredSkills,
        experience: Number(experience) || 0,
        description: description.trim()
      });
      setIsModalOpen(false);
      // Reset
      setTitle('');
      setCompany('');
      setDescription('');
    } catch (err: any) {
      setError(err.message || 'Failed to create job');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            <span>Target Job Descriptions & Roles</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Define recruitment criteria, skill ontology, and experience threshold for automated NLP screening
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="jobs-open-create-modal-btn"
            onClick={() => {
              setError(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Custom Job</span>
          </button>
        </div>
      </div>

      {/* Quick Add Presets Carousel / Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Expanded Target Job Catalog (1-Click Instant Add)
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            {TARGET_JOB_PRESETS.length} pre-configured technical roles available
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-1">
          {TARGET_JOB_PRESETS.slice(0, 6).map((preset) => {
            const isLoaded = jobs.some((j) => j.title.toLowerCase() === preset.title.toLowerCase());
            return (
              <button
                key={preset.presetId}
                type="button"
                onClick={() => handleQuickAddPreset(preset)}
                disabled={isSubmitting}
                className="p-2.5 bg-slate-800/80 hover:bg-slate-700/90 border border-slate-700 hover:border-indigo-400 rounded-xl text-left transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="text-lg mb-1">{preset.icon}</div>
                  <div className="text-xs font-bold text-white group-hover:text-indigo-300 leading-tight">
                    {preset.title}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{preset.category}</div>
                </div>
                <div className="mt-2 text-[10px] font-semibold text-indigo-400 flex items-center gap-1">
                  <span>+ Quick Load</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {jobs.map((job) => {
          const isActive = job.id === activeJobId;
          return (
            <div
              key={job.id}
              className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden ${
                isActive
                  ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="p-5 space-y-4">
                {/* Header info */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{job.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-0.5">
                      <span className="text-indigo-700 font-semibold">{job.company}</span>
                      <span>•</span>
                      <span>⏱ {job.experience} yrs req</span>
                      {job.category && (
                        <>
                          <span>•</span>
                          <span className="text-slate-400">{job.category}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {isActive && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
                      Active Target
                    </span>
                  )}
                </div>

                {/* Description snippet */}
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {job.description}
                </p>

                {/* Required Skills */}
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-emerald-600" />
                    <span>Required Skills ({job.required_skills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {job.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preferred Skills */}
                {job.preferred_skills && job.preferred_skills.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>Preferred Skills</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {job.preferred_skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  id={`jobs-select-active-${job.id}`}
                  onClick={() => onSelectActiveJob(job.id)}
                  disabled={isActive}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white cursor-default shadow-xs'
                      : 'bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200'
                  }`}
                >
                  {isActive ? 'Current Target' : 'Select for Screening'}
                </button>

                {jobs.length > 1 && (
                  <button
                    id={`jobs-delete-${job.id}`}
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${job.title}"?`)) {
                        onDeleteJob(job.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Job Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                  <span>Create Job Description</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Enter criteria to extract keywords and rank candidate resumes
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Demo Templates */}
            <div className="mb-5 p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2">
              <div className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Pre-Fill with Industry Job Template:</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                {TARGET_JOB_PRESETS.map((preset) => (
                  <button
                    key={preset.presetId}
                    type="button"
                    onClick={() => handleLoadPresetToForm(preset)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-indigo-800 hover:bg-indigo-100 border border-indigo-200 shadow-2xs cursor-pointer flex items-center gap-1"
                  >
                    <span>{preset.icon}</span>
                    <span>{preset.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Job Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Job Title *
                  </label>
                  <input
                    id="create-job-title-input"
                    type="text"
                    required
                    placeholder="e.g. Python Developer"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    id="create-job-company-input"
                    type="text"
                    placeholder="e.g. TechCorp Solutions"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Minimum Experience */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Minimum Experience Required: <span className="text-blue-600 font-extrabold">{experience} years</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="create-job-exp-slider"
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={experience}
                    onChange={(e) => setExperience(parseFloat(e.target.value))}
                    className="w-full cursor-pointer accent-blue-600"
                  />
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 border border-slate-200 w-16 text-center">
                    {experience} yrs
                  </span>
                </div>
              </div>

              {/* Required Skills Tag Builder */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Required Skills (Weight: 50% in ranking formula) *
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Type skill & press Enter (e.g. Python, SQL, Git)"
                    value={requiredSkillsInput}
                    onChange={(e) => setRequiredSkillsInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRequiredSkill(requiredSkillsInput);
                      }
                    }}
                    className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddRequiredSkill(requiredSkillsInput)}
                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200 min-h-[40px]">
                  {requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveRequiredSkill(skill)}
                        className="hover:text-emerald-950"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {requiredSkills.length === 0 && (
                    <span className="text-xs text-slate-400 italic">No required skills added yet</span>
                  )}
                </div>
              </div>

              {/* Preferred Skills Tag Builder */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred / Nice-to-Have Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Type preferred skill (e.g. AWS, Docker)"
                    value={preferredSkillsInput}
                    onChange={(e) => setPreferredSkillsInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPreferredSkill(preferredSkillsInput);
                      }
                    }}
                    className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddPreferredSkill(preferredSkillsInput)}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200 min-h-[40px]">
                  {preferredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-300"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemovePreferredSkill(skill)}
                        className="hover:text-indigo-950"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Job Description Textarea */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Description Text (Used for TF-IDF Vectorization & Cosine Similarity) *
                </label>
                <textarea
                  id="create-job-desc-textarea"
                  required
                  rows={4}
                  placeholder="Enter detailed job description, responsibilities, and qualifications..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed font-mono"
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  id="create-job-submit-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving to Database...' : 'Save & Rank Candidates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
