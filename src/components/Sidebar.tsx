import React from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  FileText, 
  Map as MapIcon, 
  BarChart3, 
  Bell, 
  Settings as SettingsIcon, 
  LogOut, 
  ShieldCheck, 
  Users, 
  ShieldAlert,
  ClipboardCheck,
  User,
  X
} from 'lucide-react';
import { ActiveTab, RoleMode } from '../types';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  role: RoleMode;
  setRole: (role: RoleMode) => void;
  notificationsCount: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  role, 
  setRole, 
  notificationsCount, 
  isOpen, 
  onClose 
}: SidebarProps) {
  const { user, logout, isAuthenticated } = useAuth();

  const getAvatarLetter = () => {
    if (isAuthenticated && user) {
      return user.full_name.charAt(0).toUpperCase();
    }
    switch (role) {
      case 'ADMIN': return 'A';
      case 'PLANNER': return 'P';
      case 'TECHNICAL_REVIEWER': return 'R';
      case 'APPLICANT': return 'C';
    }
  };

  const getSubText = () => {
    if (isAuthenticated && user) {
      return user.email;
    }
    switch (role) {
      case 'APPLICANT': return 'Isaac Citizen';
      case 'PLANNER': return 'Planner Workspace';
      case 'ADMIN': return 'Control Center';
      case 'TECHNICAL_REVIEWER': return 'Compliance Inspector';
    }
  };

  // Enforced Dynamic Navigation Filter based on the Active Role clearance
  const getNavItems = () => {
    const currentRole = isAuthenticated && user ? user.role : role;
    
    const items = [
      { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ];

    if (currentRole === 'ADMIN') {
      items.push(
        { id: 'Users', label: 'Clearance Controls', icon: Users },
        { id: 'Reports', label: 'Reports', icon: BarChart3 },
        { id: 'Settings', label: 'Settings', icon: SettingsIcon }
      );
    } else if (currentRole === 'PLANNER') {
      items.push(
        { id: 'Applications', label: 'Applications', icon: FileText },
        { id: 'Map', label: 'GIS Map', icon: MapIcon },
        { id: 'Reports', label: 'Reports', icon: BarChart3 }
      );
    } else if (currentRole === 'TECHNICAL_REVIEWER') {
      items.push(
        { id: 'ComplianceChecks', label: 'Compliance Checks', icon: ClipboardCheck },
        { id: 'Map', label: 'GIS Plan Map', icon: MapIcon }
      );
    } else {
      // APPLICANT
      items.push(
        { id: 'Applications', label: 'Submit App', icon: FileCheckIcon },
        { id: 'Map', label: 'Explore Parcels', icon: MapIcon }
      );
    }

    return items;
  };

  const handleNavItemClick = (tabId: ActiveTab) => {
    setActiveTab(tabId);
    onClose();
  };

  const handleLogoutClick = async () => {
    setActiveTab('Home');
    onClose();
    if (isAuthenticated) {
      await logout();
    }
  };

  return (
    <>
      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div 
          id="sidebar-overlay-backdrop"
          onClick={onClose} 
          className="md:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        />
      )}

      <aside 
        id="app-navigation-sidebar"
        className={`w-[280px] h-screen bg-brand-primary flex flex-col py-6 shadow-xl text-white select-none shrink-0 
          fixed md:sticky top-0 left-0 z-50 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Brand Header */}
        <div className="px-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-gold-tint/90 rounded flex items-center justify-center shadow-inner hover:rotate-12 transition-transform duration-300">
                <Building2 className="text-brand-primary w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-brand-gold-tint tracking-tight leading-none font-sans">IM-IPALS</h1>
                <p className="text-[10px] text-white/50 tracking-widest uppercase font-mono mt-1">Land Auth</p>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              id="sidebar-close-trigger"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamic Active User Identity Profile Card */}
          <div className="mt-6 p-3 rounded-lg bg-white/5 border border-white/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-white/40 tracking-wider font-bold">Acting Workspace</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center font-bold text-sm text-white shrink-0 shadow-sm border border-white/15">
                {getAvatarLetter()}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold leading-tight text-white/90 truncate">
                  {isAuthenticated && user ? user.full_name : `${role} User`}
                </p>
                <p className="text-[10px] text-white/50 truncate font-mono">{getSubText()}</p>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="p-1 text-center bg-brand-gold-tint/10 text-brand-gold text-[9px] uppercase tracking-wider rounded font-semibold mt-1">
                DEMO PREVIEW SESSION
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3">
          {getNavItems().map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-nav-${item.id}`}
                key={item.id}
                onClick={() => handleNavItemClick(item.id as ActiveTab)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-md transition-all text-left ${
                  isActive 
                    ? 'bg-white/10 text-white font-bold border-l-4 border-brand-gold text-brand-gold shadow-sm' 
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-brand-gold' : 'text-white/60'}`} />
                  <span className="text-sm font-semibold tracking-wide uppercase font-sans text-xs">{item.label}</span>
                </span>
              </button>
            );
          })}

          {/* Notifications Button */}
          {((isAuthenticated && (user?.role === 'APPLICANT' || user?.role === 'PLANNER')) || (!isAuthenticated && role === 'APPLICANT')) && (
            <button
              id="sidebar-nav-notifications"
              onClick={() => handleNavItemClick('Notifications')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-md transition-all text-left ${
                activeTab === 'Notifications' 
                  ? 'bg-white/10 text-white font-bold border-l-4 border-brand-gold text-brand-gold shadow-sm' 
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-white/60" />
                <span className="text-sm font-semibold tracking-wide uppercase font-sans text-xs">Notifications</span>
              </span>
              {notificationsCount > 0 && (
                <span className="bg-rose-500 font-bold text-[10px] text-white px-1.5 py-0.5 rounded-full ring-2 ring-brand-primary">
                  {notificationsCount}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* Footer Navigation Area */}
        <div className="px-3 pt-6 border-t border-white/10 space-y-1">
          <button
            id="sidebar-logout-trigger"
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded text-left text-white/65 hover:text-rose-400 hover:bg-rose-500/10 transition-all font-semibold"
          >
            <LogOut className="w-4 h-4 text-white/40" />
            <span className="text-xs uppercase font-bold tracking-wider">
              {isAuthenticated ? 'Sign Out Session' : 'Exit Workspace'}
            </span>
          </button>

          <div className="p-3 text-center text-[10px] text-white/30 font-mono tracking-wider">
            v5.0.0-SECURED
          </div>
        </div>
      </aside>
    </>
  );
}

// Simple fallback icon for submit application
function FileCheckIcon(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
      <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
      <path d="m9 15 2 2 4-4"/>
    </svg>
  );
}


