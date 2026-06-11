import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallbackToLogin?: boolean;
  onSetTab?: (tab: any) => void;
}

export default function ProtectedRoute({ 
  children, 
  fallbackToLogin = true,
  onSetTab
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, error } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-12 text-center" id="protected-route-loading">
        <div className="w-12 h-12 border-4 border-brand-primary border-t-brand-gold rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium mt-4 text-xs uppercase tracking-wider font-sans">
          Verifying secure IM-IPALS clearance credentials...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-lg text-center" id="protected-route-denied">
        <div className="w-14 h-14 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>
        
        <h2 className="text-lg font-bold text-slate-800 tracking-tight">Security Clearance Required</h2>
        <p className="text-xs text-slate-505 mt-2 leading-relaxed">
          The requested system view requires an active authenticated session. Please login or register an applicant account to proceed.
        </p>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-xs text-rose-650 mt-4 leading-relaxed font-sans text-left">
            <b>Session Error:</b> {error}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {onSetTab ? (
            <button
              onClick={() => onSetTab('Home')}
              className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              Sign In / Register
            </button>
          ) : (
            <p className="text-xs text-slate-400 font-mono">Use the Back to Public Portal link to authenticate.</p>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
