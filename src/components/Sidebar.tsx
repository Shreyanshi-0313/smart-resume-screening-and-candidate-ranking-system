import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  UploadCloud, 
  Award, 
  GitCompare, 
  BarChart3, 
  BookOpenCheck,
  Cpu,
  ShieldCheck,
  Code2,
  ShieldAlert,
  Sliders,
  Shield
} from 'lucide-react';
import { AdminUser, ScoringWeights } from '../types';

export type NavTab = 'dashboard' | 'jobs' | 'upload' | 'rankings' | 'compare' | 'analytics' | 'viva' | 'admin';

interface SidebarProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  candidateCount: number;
  jobCount: number;
  adminUser: AdminUser | null;
  scoringWeights?: ScoringWeights;
  onOpenAuthModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  candidateCount,
  jobCount,
  adminUser,
  scoringWeights = { skillWeight: 50, similarityWeight: 30, experienceWeight: 20 },
  onOpenAuthModal
}) => {
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'jobs' as NavTab,
      label: 'Target Jobs',
      icon: Briefcase,
      badge: jobCount
    },
    {
      id: 'upload' as NavTab,
      label: 'Upload Resumes',
      icon: UploadCloud,
      badge: null
    },
    {
      id: 'rankings' as NavTab,
      label: 'Candidate Rankings',
      icon: Award,
      badge: candidateCount
    },
    {
      id: 'compare' as NavTab,
      label: 'Compare Candidates',
      icon: GitCompare,
      badge: null
    },
    {
      id: 'analytics' as NavTab,
      label: 'Analytics & Charts',
      icon: BarChart3,
      badge: null
    },
    {
      id: 'admin' as NavTab,
      label: 'Admin Control Panel',
      icon: Shield,
      badge: adminUser ? adminUser.role.split(' ')[0] : 'Admin'
    },
    {
      id: 'viva' as NavTab,
      label: 'Viva & Algorithms',
      icon: BookOpenCheck,
      badge: 'Viva'
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-slate-200 shrink-0 flex flex-col justify-between p-4 min-h-[calc(100vh-61px)]">
      <div>
        {/* Navigation label */}
        <div className="px-3 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Main Modules
        </div>

        {/* Navigation list */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isAdmin = item.id === 'admin';
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? isAdmin
                      ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-950/50'
                      : 'bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-900/50'
                    : isAdmin
                    ? 'text-indigo-300 hover:bg-slate-800 hover:text-white border border-indigo-500/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : isAdmin ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded-full font-bold ${
                      isActive
                        ? 'bg-indigo-800 text-white'
                        : item.badge === 'Viva'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : isAdmin
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Algorithm Quick Card */}
        <div className="mt-6 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-400 mb-2">
            <div className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              <span>Active Weights</span>
            </div>
            <button
              onClick={() => onTabChange('admin')}
              className="text-[10px] text-slate-400 hover:text-indigo-300 underline cursor-pointer"
            >
              Tune
            </button>
          </div>
          <div className="space-y-1.5 text-xs text-slate-300">
            <div className="flex justify-between items-center">
              <span>Skill Match:</span>
              <span className="font-bold text-emerald-400">{scoringWeights.skillWeight}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span>TF-IDF Cosine:</span>
              <span className="font-bold text-indigo-400">{scoringWeights.similarityWeight}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Experience:</span>
              <span className="font-bold text-amber-400">{scoringWeights.experienceWeight}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-slate-500" />
            <span>NLP + SQLite + React</span>
          </div>
          {adminUser ? (
            <span className="text-[10px] text-emerald-400 font-bold">● Admin Online</span>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="text-[10px] text-indigo-400 hover:underline cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
        <div className="flex items-start gap-2 p-2 rounded-xl bg-slate-800/40 text-[11px] text-slate-400 leading-tight">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>Explainable ranking based strictly on verified resume qualifications.</span>
        </div>
      </div>
    </aside>
  );
};

