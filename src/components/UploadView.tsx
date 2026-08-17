import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  Clock, 
  FileCheck,
  Zap,
  Info
} from 'lucide-react';
import { Job, Candidate } from '../types';
import { NavTab } from './Sidebar';

interface UploadViewProps {
  activeJob: Job | undefined;
  onUploadSuccess: () => Promise<void>;
  onNavigate: (tab: NavTab) => void;
  onSelectCandidate: (id: string) => void;
}

interface UploadProgressItem {
  filename: string;
  status: 'Processing' | 'Processed' | 'Failed';
  candidateName?: string;
  skillsFound?: string[];
  score?: number;
  error?: string;
}

export const UploadView: React.FC<UploadViewProps> = ({
  activeJob,
  onUploadSuccess,
  onNavigate,
  onSelectCandidate
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadItems, setUploadItems] = useState<UploadProgressItem[]>([]);
  const [activeTab, setActiveTab] = useState<'files' | 'paste' | 'samples'>('files');
  const [pastedText, setPastedText] = useState('');
  const [pastedCandidateName, setPastedCandidateName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample academic candidate resumes for instant loading
  const SAMPLE_RESUMES = [
    {
      name: 'Rohan Gupta (Python & Backend)',
      filename: 'Rohan_Gupta_Resume.pdf',
      text: `ROHAN GUPTA
Email: rohan.gupta@example.com | Phone: +91 98765 11223 | Pune, India

PROFESSIONAL SUMMARY
Backend Developer with 2.5 years of experience building Python and Flask web applications. Proficient in SQL databases, Docker containerization, Git version control, and RESTful API integration.

TECHNICAL SKILLS
• Python, Flask, SQL, PostgreSQL, Git, Docker, REST API, Linux

EXPERIENCE
Software Engineer - DataTech Labs (2023 - Present | 2.5 years)
• Designed backend microservices using Python and Flask.
• Managed PostgreSQL databases, written optimized SQL queries.
• Used Docker for containerized deployment and Git for version control.

EDUCATION
• B.Tech in Computer Science, COEP Pune (2019 - 2023)`
    },
    {
      name: 'Meera Nambiar (Full Stack Developer)',
      filename: 'Meera_Nambiar_Resume.pdf',
      text: `MEERA NAMBIAR
Email: meera.n@example.com | Phone: +91 97450 88990 | Kochi, India

SUMMARY
Full Stack Engineer with 3.0 years of experience developing responsive React frontends and Node.js REST API backends. Skilled in JavaScript, TypeScript, MongoDB, and Tailwind CSS.

SKILLS
• React, Node.js, JavaScript, TypeScript, MongoDB, REST API, Tailwind CSS, Express, Git

EXPERIENCE
Full Stack Developer - InnovateWeb Systems (2022 - Present | 3 years)
• Built interactive client dashboards in React and styled with Tailwind CSS.
• Developed REST APIs in Node.js and Express connected to MongoDB.
• Implemented Git pull-request code reviews.

EDUCATION
• B.Tech in IT - Model Engineering College (2018 - 2022)`
    },
    {
      name: 'Tanmay Deshmukh (DevOps Specialist)',
      filename: 'Tanmay_Deshmukh_Resume.pdf',
      text: `TANMAY DESHMUKH
Email: tanmay.d@example.com | Phone: +91 98220 44556 | Mumbai, India

SUMMARY
Cloud & DevOps Engineer with 3.5 years of experience in AWS infrastructure, Docker containerization, Kubernetes orchestration, and CI/CD pipelines.

SKILLS
• AWS, Docker, Kubernetes, Git, CI/CD, Linux, Python, Terraform

EXPERIENCE
DevOps Engineer - CloudMatrix (2021 - Present | 3.5 years)
• Automated deployment pipelines with Git and Jenkins CI/CD.
• Managed Kubernetes clusters and AWS EC2/S3 cloud services.

EDUCATION
• B.E. in Computer Engineering, VJTI Mumbai (2017 - 2021)`
    }
  ];

  const handleFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const fileArray = Array.from(files);

    const initialItems: UploadProgressItem[] = fileArray.map((f) => ({
      filename: f.name,
      status: 'Processing'
    }));
    setUploadItems(initialItems);

    try {
      const formData = new FormData();
      fileArray.forEach((file) => {
        formData.append('resumes', file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (res.ok && data.success && Array.isArray(data.candidates) && data.candidates.length > 0) {
        setUploadItems(
          data.candidates.map((c: Candidate) => ({
            filename: c.resume_filename,
            status: 'Processed',
            candidateName: c.name,
            skillsFound: c.skills,
            score: 85
          }))
        );
        await onUploadSuccess();
      } else {
        // Fallback: try reading as plain text client-side if binary parsing had an issue
        const clientReadCandidates: Array<{ filename: string; text: string }> = [];
        for (const file of fileArray) {
          try {
            const text = await file.text();
            if (text && text.trim().length > 10) {
              clientReadCandidates.push({ filename: file.name, text });
            }
          } catch {
            // Ignore file read error
          }
        }

        if (clientReadCandidates.length > 0) {
          const fallbackRes = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ textResumes: clientReadCandidates })
          });
          const fallbackData = await fallbackRes.json();
          if (fallbackData.success && fallbackData.candidates) {
            setUploadItems(
              fallbackData.candidates.map((c: Candidate) => ({
                filename: c.resume_filename,
                status: 'Processed',
                candidateName: c.name,
                skillsFound: c.skills,
                score: 85
              }))
            );
            await onUploadSuccess();
            return;
          }
        }

        setUploadItems(
          initialItems.map((item) => ({
            ...item,
            status: 'Failed',
            error: data.error || 'Server could not extract text from this format. Try pasting text or sample.'
          }))
        );
      }
    } catch (err: any) {
      setUploadItems(
        initialItems.map((item) => ({
          ...item,
          status: 'Failed',
          error: err.message || 'Connection error. Please retry.'
        }))
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadSample = async (sample: typeof SAMPLE_RESUMES[0]) => {
    setIsUploading(true);
    setUploadItems([
      {
        filename: sample.filename,
        status: 'Processing'
      }
    ]);

    try {
      const formData = new FormData();
      formData.append(
        'textResumes',
        JSON.stringify([{ filename: sample.filename, text: sample.text }])
      );

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.success && data.candidates) {
        setUploadItems(
          data.candidates.map((c: Candidate) => ({
            filename: c.resume_filename,
            status: 'Processed',
            candidateName: c.name,
            skillsFound: c.skills
          }))
        );
        await onUploadSuccess();
      }
    } catch (err: any) {
      setUploadItems([
        {
          filename: sample.filename,
          status: 'Failed',
          error: err.message
        }
      ]);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) return;

    setIsUploading(true);
    const filename = `${pastedCandidateName.trim().replace(/\s+/g, '_') || 'Pasted'}_Resume.txt`;
    setUploadItems([
      {
        filename,
        status: 'Processing'
      }
    ]);

    try {
      const formData = new FormData();
      formData.append(
        'textResumes',
        JSON.stringify([{ filename, text: pastedText }])
      );

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.success && data.candidates) {
        setUploadItems(
          data.candidates.map((c: Candidate) => ({
            filename: c.resume_filename,
            status: 'Processed',
            candidateName: c.name,
            skillsFound: c.skills
          }))
        );
        setPastedText('');
        setPastedCandidateName('');
        await onUploadSuccess();
      }
    } catch (err: any) {
      setUploadItems([
        {
          filename,
          status: 'Failed',
          error: err.message
        }
      ]);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Resume Upload & Parsing Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload PDF/DOCX resumes to extract entity information, technical skills, and calculate TF-IDF scores
          </p>
        </div>

        {activeJob && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 text-xs text-blue-900 font-semibold flex items-center gap-2 shrink-0">
            <span>Targeting:</span>
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[11px] font-bold">
              {activeJob.title}
            </span>
          </div>
        )}
      </div>

      {/* Upload Modes Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-4 pt-3 gap-2">
        <button
          onClick={() => setActiveTab('files')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'files'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload PDF / DOCX Files</span>
        </button>

        <button
          onClick={() => setActiveTab('samples')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'samples'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Load Academic Sample Resumes</span>
        </button>

        <button
          onClick={() => setActiveTab('paste')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'paste'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Paste Raw Text Resume</span>
        </button>
      </div>

      {/* Tab 1: File Dropzone */}
      {activeTab === 'files' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70 scale-[0.99]'
                : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50/80 bg-slate-50/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.doc,.txt"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleFiles(e.target.files);
              }}
            />

            <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 mx-auto flex items-center justify-center mb-4 shadow-xs">
              <UploadCloud className="w-8 h-8" />
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Drag & Drop Candidate Resumes Here
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
              Supports <strong className="text-slate-700 font-semibold">PDF (.pdf)</strong>, <strong className="text-slate-700 font-semibold">Word (.docx)</strong>, and <strong className="text-slate-700 font-semibold">Text (.txt)</strong> formats. Multiple file selection supported.
            </p>

            <button
              type="button"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition-colors"
            >
              Browse Local Files
            </button>
          </div>

          {/* NLP Pipeline step banner */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Automated 7-Step Screening Pipeline:</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-[11px] text-slate-600">
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">1. Read Binary</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">2. Extract Text</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">3. Parse Entities</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">4. Match Ontology</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">5. Save SQLite</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium">6. TF-IDF & Cosine</div>
              <div className="p-2 rounded bg-white border border-slate-200 font-medium text-emerald-700 font-bold">7. Weighted Rank</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Sample Academic Resumes */}
      {activeTab === 'samples' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Click any sample resume below to immediately trigger text parsing, skill matching, and ranking calculation for demonstration.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_RESUMES.map((sample, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm mb-1">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>{sample.name}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mb-3">
                    {sample.filename}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-4 font-mono bg-white p-2 rounded border border-slate-200 text-[11px]">
                    {sample.text}
                  </p>
                </div>

                <button
                  onClick={() => handleLoadSample(sample)}
                  disabled={isUploading}
                  className="mt-4 w-full py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
                >
                  Load & Screen This Resume
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Paste Raw Text */}
      {activeTab === 'paste' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs">
          <form onSubmit={handlePasteSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Candidate Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Aryan Sharma"
                value={pastedCandidateName}
                onChange={(e) => setPastedCandidateName(e.target.value)}
                className="w-full sm:w-1/2 px-3 py-2 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Paste Resume Text *
              </label>
              <textarea
                required
                rows={8}
                placeholder="Paste full resume text with skills, experience, and education details..."
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={isUploading || !pastedText.trim()}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-xs disabled:opacity-50"
            >
              {isUploading ? 'Extracting & Screening...' : 'Parse & Screen Resume'}
            </button>
          </form>
        </div>
      )}

      {/* Live Processing & Results Table (As specified in requirement table) */}
      {uploadItems.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-600" />
              <span>Uploaded Resumes Processing Log</span>
            </h3>

            <button
              onClick={() => onNavigate('rankings')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              <span>View Ranked Candidate List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Resume File</th>
                  <th className="py-3 px-4">Extracted Candidate Name</th>
                  <th className="py-3 px-4">Detected Skills</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uploadItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono font-medium text-slate-800">
                      {item.filename}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {item.candidateName || '—'}
                    </td>
                    <td className="py-3 px-4">
                      {item.skillsFound && item.skillsFound.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {item.skillsFound.slice(0, 4).map((s) => (
                            <span
                              key={s}
                              className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200"
                            >
                              {s}
                            </span>
                          ))}
                          {item.skillsFound.length > 4 && (
                            <span className="text-[10px] text-slate-500 font-medium">
                              +{item.skillsFound.length - 4} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Processing...</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {item.status === 'Processing' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3 animate-spin" />
                          Processing
                        </span>
                      ) : item.status === 'Processed' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle className="w-3 h-3" />
                          Processed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertCircle className="w-3 h-3" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.status === 'Processed' && (
                        <button
                          onClick={() => onNavigate('rankings')}
                          className="px-2.5 py-1 rounded text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                        >
                          View Ranking
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
