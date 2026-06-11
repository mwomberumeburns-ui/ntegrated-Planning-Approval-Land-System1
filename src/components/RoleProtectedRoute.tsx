import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldX, ArrowRight } from 'lucide-react';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('ADMIN' | 'PLANNER' | 'TECHNICAL_REVIEWER' | 'APPLICANT')[];
  onRedirectToDashboard: (role: string) => void;
}

export default function RoleProtectedRoute({ 
  children, 
  allowedRoles,
  onRedirectToDashboard
}: RoleProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (isAuthenticated && user && !allowedRoles.includes(user.role)) {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            onRedirectToDashboard(user.role);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [user, isAuthenticated, allowedRoles, onRedirectToDashboard]);

  if (!isAuthenticated || !user) {
    return null; // Let the main ProtectedRoute guide them
  }

  const isAllowed = allowedRoles.includes(user.role);

  if (!isAllowed) {
    return (
      <div 
        className="max-w-xl mx-auto my-12 bg-white rounded-2xl border border-rose-100 p-8 md:p-10 shadow-xl text-center animate-fade-in-slide"
        id="role-protected-route-denied"
      >
        <div className="w-16 h-16 bg-rose-50 border border-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-9 h-9 stroke-[1.5]" />
        </div>

        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Access Denied</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mt-3 leading-relaxed font-sans">
          You do not have permission to view this page. The current workspace views are restricted to <span className="font-bold text-brand-primary">{allowedRoles.join(', ')}</span> clearances.
        </p>

        <div className="my-6 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-left max-w-sm mx-auto font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Your Current Role:</span>
            <span className="font-extrabold text-rose-600">{user.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Workspace Clearance:</span>
            <span className="font-extrabold text-slate-700">{allowedRoles.join(' | ')}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => onRedirectToDashboard(user.role)}
            className="w-full max-w-xs py-3 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 mx-auto shadow-md"
          >
            <span>Redirect to My Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <p className="text-[11px] font-medium text-slate-400 italic">
            Auto-routing back inside {countdown} seconds...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
