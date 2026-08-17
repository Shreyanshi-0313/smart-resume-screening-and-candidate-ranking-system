import React from 'react';
import { Job, AdminUser } from '../types';
import { 
  GraduationCap, 
  Briefcase, 
  RotateCcw, 
  BookOpen, 
  Sparkles,
  ShieldCheck,
  Shield,
  LogOut,
  UserCheck
} from 'lucide-react';

interface HeaderProps {
  jobs: Job[];
  activeJobId: string;
  onSelectJob: (id: string) => void;
  onResetDemo: () => void;
  onOpenVivaGuide: () => void;
  isResetting: boolean;
  adminUser: AdminUser | null;
  onOpenAdminAuth: () => void;
  onOpenAdminPanel: () => void;
  onAdminLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  jobs,
  activeJobId,
  onSelectJob,
  onResetDemo,
  onOpenVivaGuide,
  isResetting,
  adminUser,
  onOpenAdminAuth,
  onOpenAdminPanel,
  onAdminLogout
}) => {
  const activeJob = jobs.find((j) => j.id === activeJobId);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Left: Project title and academic badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                SmartHire NLP
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                Resume Screener
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Automated Resume Screening & Candidate Ranking System
            </p>
          </div>
        </div>

        {/* Right: Controls & Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {/* Active Job Selector */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-xs">
            <Briefcase className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-xs font-medium text-slate-500 hidden md:inline">Target:</span>
            <select
              id="header-job-selector"
              value={activeJobId}
              onChange={(e) => onSelectJob(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-2 max-w-[180px] sm:max-w-[210px] truncate"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.company})
                </option>
              ))}
            </select>
          </div>

          {/* Admin Access / Status Button */}
          {adminUser ? (
            <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 rounded-xl px-2.5 py-1">
              <button
                onClick={onOpenAdminPanel}
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 hover:text-indigo-950 cursor-pointer"
                title="Open Admin Control Panel"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span className="truncate max-w-[110px]">{adminUser.username} (Admin)</span>
              </button>
              <button
                onClick={onAdminLogout}
                className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                title="Logout Admin"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              id="header-admin-login-btn"
              onClick={onOpenAdminAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
              title="Admin Login to tune weights, bulk review, and view audit trail"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>Admin Login</span>
            </button>
          )}

          {/* Viva Defense Guide Button */}
          <button
            id="header-viva-guide-btn"
            onClick={onOpenVivaGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors shadow-xs cursor-pointer"
            title="Open Viva Defense Guide, Architecture & Formula Breakdown"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Viva & Formulas</span>
          </button>

          {/* Reset / Seed Demo Data */}
          <button
            id="header-reset-demo-btn"
            onClick={onResetDemo}
            disabled={isResetting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 border border-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
            title="Reset sample candidate resumes and job descriptions"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            <span>{isResetting ? 'Resetting...' : 'Seed Data'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

