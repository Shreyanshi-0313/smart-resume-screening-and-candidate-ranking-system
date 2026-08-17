import React, { useState } from 'react';
import { Shield, KeyRound, UserCheck, AlertCircle, Sparkles, X, Lock, CheckCircle2 } from 'lucide-react';
import { AdminUser } from '../types';
import { api } from '../services/api';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: AdminUser) => void;
  currentAdmin: AdminUser | null;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  currentAdmin
}) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await api.adminLogin({ username, password });
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRoleLogin = async (role: 'Super Admin' | 'HR Lead' | 'Technical Recruiter') => {
    setLoading(true);
    setError(null);
    try {
      const user = await api.adminLogin({ role });
      onLoginSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="admin-auth-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="admin-auth-card"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative">
          <button
            id="close-admin-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-inner">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Recruiter Admin Portal
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/20">
                  v2.4
                </span>
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Authentication & System Control Panel
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick 1-Click Role Login for demo / evaluation */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1-Click Quick Demo Login
              </span>
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> No password needed
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                id="quick-login-superadmin"
                type="button"
                onClick={() => handleQuickRoleLogin('Super Admin')}
                disabled={loading}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-indigo-100 hover:border-indigo-300 text-slate-800 transition-all text-center group"
              >
                <span className="text-xl mb-1 group-hover:scale-110 transition-transform">👑</span>
                <span className="text-xs font-bold text-indigo-950">Super Admin</span>
                <span className="text-[10px] text-indigo-600 font-medium">Full Access</span>
              </button>

              <button
                id="quick-login-hrlead"
                type="button"
                onClick={() => handleQuickRoleLogin('HR Lead')}
                disabled={loading}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-100 hover:border-emerald-300 text-slate-800 transition-all text-center group"
              >
                <span className="text-xl mb-1 group-hover:scale-110 transition-transform">👔</span>
                <span className="text-xs font-bold text-emerald-950">HR Lead</span>
                <span className="text-[10px] text-emerald-600 font-medium">Talent Exec</span>
              </button>

              <button
                id="quick-login-recruiter"
                type="button"
                onClick={() => handleQuickRoleLogin('Technical Recruiter')}
                disabled={loading}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-amber-100 bg-amber-50/50 hover:bg-amber-100 hover:border-amber-300 text-slate-800 transition-all text-center group"
              >
                <span className="text-xl mb-1 group-hover:scale-110 transition-transform">💻</span>
                <span className="text-xs font-bold text-amber-950">Tech Lead</span>
                <span className="text-[10px] text-amber-600 font-medium">Screening</span>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-xs uppercase font-medium text-slate-400">
              Or Sign In With Password
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleManualLogin} className="space-y-4">
            {error && (
              <div
                id="admin-login-error"
                className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-xs"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username
              </label>
              <div className="relative">
                <input
                  id="admin-username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-800"
                />
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Default: admin</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-800"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Default: admin123</span>
            </div>

            <button
              id="admin-submit-login-btn"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In as Administrator</span>
                </>
              )}
            </button>
          </form>

          {currentAdmin && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Active Session: {currentAdmin.name} ({currentAdmin.role})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
