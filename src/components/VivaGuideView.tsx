import React, { useState } from 'react';
import { 
  BookOpen, 
  Cpu, 
  Layers, 
  HelpCircle, 
  Code, 
  CheckCircle, 
  Sparkles, 
  Calculator,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Database,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { 
  preprocessText, 
  calculateCosineSimilarity, 
  extractSkillsFromText 
} from '../services/nlpEngine';

export const VivaGuideView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'sandbox' | 'architecture' | 'formulas' | 'viva_qa' | 'code'>('sandbox');

  // Sandbox State
  const [sandboxJd, setSandboxJd] = useState('Looking for a Python developer proficient in Flask, SQL databases, Git version control, and RESTful APIs.');
  const [sandboxResume, setSandboxResume] = useState('Software Engineer with experience in Python programming, Flask web applications, SQL queries, and Git.');
  
  // Expanded FAQ items state
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Compute live sandbox calculation
  const jdTokens = preprocessText(sandboxJd);
  const resumeTokens = preprocessText(sandboxResume);
  const sandboxSim = calculateCosineSimilarity(sandboxJd, sandboxResume);
  const jdSkills = extractSkillsFromText(sandboxJd);
  const resumeSkills = extractSkillsFromText(sandboxResume);
  const matchedSkills = jdSkills.filter((s) => resumeSkills.includes(s));
  const skillScore = jdSkills.length > 0 ? Math.round((matchedSkills.length / jdSkills.length) * 100) : 100;
  const expScore = 100;
  const finalScore = Math.round((skillScore * 0.5) + (sandboxSim * 0.3) + (expScore * 0.2));

  // Vocabulary for sandbox
  const sharedVocab = Array.from(new Set([...jdTokens, ...resumeTokens])).sort();

  const vivaQuestions = [
    {
      q: "1. What is the core objective of this project?",
      a: "The objective is to automate the initial screening of candidate resumes against job descriptions by parsing unstructured documents (PDF/DOCX), extracting verified technical skills, computing contextual text similarity via TF-IDF Vectorization & Cosine Similarity, and ranking candidates through a weighted, transparent scoring formula."
    },
    {
      q: "2. Why use TF-IDF and Cosine Similarity instead of simple keyword matching?",
      a: "Simple keyword counting suffers from term frequency bias and fails to capture contextual significance. TF-IDF (Term Frequency - Inverse Document Frequency) down-weights common conversational filler words while amplifying domain-specific technical terminology. Cosine Similarity measures the angle between multi-dimensional document vectors, making the score invariant to resume document length."
    },
    {
      q: "3. What is the mathematical formula for Cosine Similarity?",
      a: "Cosine Similarity is computed as the normalized dot product of two TF-IDF vectors: cos(θ) = (A · B) / (||A|| × ||B||) = Σ(Ai × Bi) / (√Σ(Ai²) × √Σ(Bi²)). The resulting scalar lies between 0 (completely orthogonal/unrelated) and 1 (identical vector orientation), which we convert to a 0–100% score."
    },
    {
      q: "4. What is the weighted ranking formula used in this system?",
      a: "Final Candidate Score = (Skill Match Score × 0.50) + (TF-IDF Cosine Similarity × 0.30) + (Experience Match Score × 0.20). Skills are weighted highest (50%) as mandatory job prerequisites, NLP similarity (30%) captures qualitative narrative alignment, and verified work experience (20%) ensures seniority alignment."
    },
    {
      q: "5. How does the system extract text and entities from PDF and DOCX resumes?",
      a: "The system uses Python libraries (pypdf for PDF stream extraction and python-docx for DOCX paragraph traversal). Information extraction heuristics and Regular Expressions (Regex) extract email addresses, phone numbers, education qualifications (B.Tech, M.Tech, MCA), and years of experience."
    },
    {
      q: "6. How are technical skills identified from resume text?",
      a: "A predefined technical ontology and keyword boundary matching (RegEx word boundaries: r'(?:^|[^a-zA-Z0-9_#+-])skill(?:$|[^a-zA-Z0-9_#+-])') identifies programming languages, frameworks, databases, and cloud tools without false positives (e.g. distinguishing 'C' from common letters or 'Java' from 'JavaScript')."
    },
    {
      q: "7. What database is used and what is the database schema?",
      a: "We utilize SQLite (a lightweight, ACID-compliant relational SQL engine). The schema contains 3 relational tables: `jobs` (id, title, company, required_skills, preferred_skills, experience, description), `candidates` (id, name, email, phone, education, experience, skills, resume_filename, resume_text), and `applications` (id, job_id, candidate_id, skill_score, similarity_score, experience_score, final_score, matched_skills, missing_skills, status)."
    },
    {
      q: "8. How does this system prevent algorithmic discrimination or bias?",
      a: "Candidate photographs, gender, race, age, and religious identifiers are completely omitted from the NLP vectorization and ranking calculations. The algorithm scores candidates exclusively on objective, job-related qualifications: technical skills, verified experience, and documented project competence."
    },
    {
      q: "9. Why is Euclidean distance less suitable than Cosine Similarity for text matching?",
      a: "Euclidean distance measures the straight-line geometric distance between two points. A long, comprehensive resume and a short, concise resume covering the exact same topics would have a large Euclidean distance due to difference in word count, whereas Cosine Similarity measures vector orientation and remains unaffected by document length."
    },
    {
      q: "10. What are future enhancements for this project?",
      a: "Future improvements could include: (1) Integrating Transformer embeddings (like BERT / RoBERTa / Sentence-Transformers) for semantic synonym matching (e.g., recognizing that 'React.js' and 'React' or 'Postgres' and 'PostgreSQL' are identical), (2) OCR for scanned image resumes, and (3) Automated calendar scheduling integration for shortlisted candidates."
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Defense & Viva Toolkit</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            Algorithm Defense, Mathematical Formulas & Viva Q&A
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Interactive mathematical sandbox, full architecture workflow diagram, scoring formulas, and 10+ standard viva exam questions for college project defense.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-mono text-blue-400 border border-slate-700">
            Python 3.x + SQLite + React
          </span>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-4 pt-3 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('sandbox')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'sandbox'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Interactive NLP Sandbox</span>
        </button>

        <button
          onClick={() => setActiveSubTab('architecture')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'architecture'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>System Architecture</span>
        </button>

        <button
          onClick={() => setActiveSubTab('formulas')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'formulas'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Mathematical Formulas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('viva_qa')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'viva_qa'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          <span>10 Viva Defense Questions</span>
        </button>

        <button
          onClick={() => setActiveSubTab('code')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'code'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Code className="w-4 h-4 text-purple-600" />
          <span>Backend Python Code</span>
        </button>
      </div>

      {/* Tab 1: Interactive NLP Sandbox */}
      {activeSubTab === 'sandbox' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-6">
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              <strong>Live Academic Simulator:</strong> Modify either the Job Description snippet or Resume snippet below to see step-by-step tokenization, vocabulary matrix generation, TF-IDF vector weights, and cosine similarity calculated live.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input 1: JD Snippet */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Sample Job Description Snippet:
              </label>
              <textarea
                rows={3}
                value={sandboxJd}
                onChange={(e) => setSandboxJd(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <div className="mt-1 text-[11px] text-slate-500">
                Extracted Tokens: <span className="font-mono text-slate-700 font-semibold">{jdTokens.join(', ') || 'none'}</span>
              </div>
            </div>

            {/* Input 2: Resume Snippet */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Sample Candidate Resume Snippet:
              </label>
              <textarea
                rows={3}
                value={sandboxResume}
                onChange={(e) => setSandboxResume(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <div className="mt-1 text-[11px] text-slate-500">
                Extracted Tokens: <span className="font-mono text-slate-700 font-semibold">{resumeTokens.join(', ') || 'none'}</span>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-300">Live Mathematical Outputs:</span>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span>Skill Match: <strong className="text-emerald-400">{skillScore}%</strong></span>
                <span>Cosine Sim: <strong className="text-blue-400">{sandboxSim}%</strong></span>
                <span>Final Rank Score: <strong className="text-purple-400">{finalScore}%</strong></span>
              </div>
            </div>

            {/* Step-by-step vector matrix */}
            <div>
              <div className="text-xs font-bold text-blue-400 mb-2">
                Document Term Frequency & Vocabulary Matrix (N = 2 documents):
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-[10px] text-slate-400 uppercase">
                      <th className="py-1 px-2">Term (Word)</th>
                      <th className="py-1 px-2">JD Freq</th>
                      <th className="py-1 px-2">Resume Freq</th>
                      <th className="py-1 px-2">Document Freq (DF)</th>
                      <th className="py-1 px-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                    {sharedVocab.slice(0, 10).map((word) => {
                      const inJd = jdTokens.filter((t) => t === word).length;
                      const inRes = resumeTokens.filter((t) => t === word).length;
                      const df = (inJd > 0 ? 1 : 0) + (inRes > 0 ? 1 : 0);
                      const isShared = inJd > 0 && inRes > 0;
                      return (
                        <tr key={word} className={isShared ? 'bg-blue-900/30' : ''}>
                          <td className="py-1 px-2 font-bold text-slate-200">{word}</td>
                          <td className="py-1 px-2 text-slate-300">{inJd}</td>
                          <td className="py-1 px-2 text-slate-300">{inRes}</td>
                          <td className="py-1 px-2 text-slate-300">{df}</td>
                          <td className="py-1 px-2">
                            {isShared ? (
                              <span className="text-emerald-400 font-semibold">✓ Vector Overlap</span>
                            ) : (
                              <span className="text-slate-500">Single doc</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: System Architecture */}
      {activeSubTab === 'architecture' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              End-to-End System Workflow & Architecture
            </h3>
            <p className="text-xs text-slate-500">
              The application operates through 4 distinct architectural layers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Step 1 */}
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold mb-3">
                  1
                </div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">
                  Ingestion & Parsing
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Recruiter enters Job Description; Candidate resumes uploaded as PDF/DOCX. Text streams extracted via PyPDF / python-docx.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-blue-200 text-[10px] font-mono text-blue-700">
                Input: PDF/DOCX/Text
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold mb-3">
                  2
                </div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">
                  NLP Preprocessing
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Text cleaned: lowercase conversion, punctuation removal, tokenization, stop-word removal, and domain skill extraction.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-indigo-200 text-[10px] font-mono text-indigo-700">
                Stop-words + RegEx Ontology
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs font-bold mb-3">
                  3
                </div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">
                  Vectorization & Similarity
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  TF-IDF vectors built for JD and Resume. Multi-dimensional Cosine Similarity angle computed between vector spaces.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-purple-200 text-[10px] font-mono text-purple-700">
                TF-IDF + Cosine Formula
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold mb-3">
                  4
                </div>
                <h4 className="text-xs font-bold text-slate-900 mb-1">
                  Weighted Ranking & Storage
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Weighted scoring (50% Skill + 30% Similarity + 20% Exp). Saved into SQLite relational database; ranked on leaderboard.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-emerald-200 text-[10px] font-mono text-emerald-700">
                SQLite DB + React UI
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Mathematical Formulas */}
      {activeSubTab === 'formulas' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-6">
          <div className="space-y-4">
            {/* Formula 1: Final Weighted Formula */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold text-slate-900 mb-2">
                1. Final Candidate Ranking Score:
              </h4>
              <div className="p-3 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs">
                Final_Score = (Skill_Match × 0.50) + (TFIDF_Cosine_Similarity × 0.30) + (Experience_Match × 0.20)
              </div>
            </div>

            {/* Formula 2: Skill Match */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold text-slate-900 mb-2">
                2. Skill Match Score (Weight: 50%):
              </h4>
              <div className="p-3 rounded-lg bg-slate-900 text-blue-400 font-mono text-xs">
                Skill_Match_Score = (|Matched_Required_Skills| / |Total_Job_Required_Skills|) × 100
              </div>
            </div>

            {/* Formula 3: TF-IDF & Cosine */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold text-slate-900 mb-2">
                3. TF-IDF & Cosine Similarity (Weight: 30%):
              </h4>
              <div className="p-3 rounded-lg bg-slate-900 text-purple-400 font-mono text-xs space-y-1">
                <div>TF(t, d) = (count of term t in document d) / (total terms in d)</div>
                <div>IDF(t) = ln((N + 1) / (DF(t) + 1)) + 1</div>
                <div>TF-IDF(t, d) = TF(t, d) × IDF(t)</div>
                <div className="pt-1 text-white">Cosine_Similarity(A, B) = (A · B) / (||A|| × ||B||) × 100</div>
              </div>
            </div>

            {/* Formula 4: Experience Score */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <h4 className="text-xs font-bold text-slate-900 mb-2">
                4. Experience Match Score (Weight: 20%):
              </h4>
              <div className="p-3 rounded-lg bg-slate-900 text-amber-400 font-mono text-xs">
                Experience_Score = min(100.0, (Candidate_Experience_Years / Required_Experience_Years) × 100.0)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: 10 Viva Questions & Model Answers */}
      {activeSubTab === 'viva_qa' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Top 10 Viva Exam Questions & Model Answers
            </h3>
            <p className="text-xs text-slate-500">
              Click any question below to expand the academic model response
            </p>
          </div>

          <div className="space-y-3">
            {vivaQuestions.map((item, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-900">{item.q}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isExpanded && (
                    <div className="p-4 bg-white border-t border-slate-100 text-xs text-slate-700 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 5: Python Backend Code */}
      {activeSubTab === 'code' && (
        <div className="bg-white p-6 rounded-b-xl border border-t-0 border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Python Backend Architecture Files
            </h3>
            <p className="text-xs text-slate-500">
              All backend logic is fully written and organized in the <code className="font-mono font-bold text-blue-700">/backend</code> folder:
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-900 text-slate-200 font-mono text-xs space-y-1">
              <div>📁 backend/</div>
              <div>├── 📄 app.py <span className="text-slate-400"># Flask REST API endpoints</span></div>
              <div>├── 📄 database.py <span className="text-slate-400"># SQLite schema initialization</span></div>
              <div>├── 📄 models.py <span className="text-slate-400"># Data access layer for Jobs, Candidates & Applications</span></div>
              <div>├── 📄 nlp_processor.py <span className="text-slate-400"># Text preprocessing, TF-IDF, Cosine Similarity</span></div>
              <div>├── 📄 resume_parser.py <span className="text-slate-400"># PDF/DOCX extraction & entity parser</span></div>
              <div>├── 📄 matching.py <span className="text-slate-400"># 50-30-20 weighted ranking algorithm</span></div>
              <div>└── 📄 requirements.txt <span className="text-slate-400"># Flask, pypdf, python-docx, flask-cors</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
