
import React, { useState, useEffect } from 'react';
import { 
  RoleMode, 
  ActiveTab, 
  Application, 
  LandPlot, 
  AuditLog, 
  ApplicationStatus 
} from './types';
import { 
  initialApplications, 
  initialLandPlots, 
  initialAuditLogs 
} from './data';

// Import Viewports
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import ApplicantDashboard from './components/ApplicantDashboard';
import PlannerDashboard from './components/PlannerDashboard';
import ApplicationReview from './components/ApplicationReview';
import NewApplicationForm from './components/NewApplicationForm';
import MapView from './components/MapView';
import SystemDashboard from './components/SystemDashboard';

// Import Secure dynamic views & context controllers
import { useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import AdminUsersView from './components/AdminUsersView';
import TechnicalReviewerDashboard from './components/TechnicalReviewerDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';

// Import Icons for auxiliary pages (Notifications, Reports, Settings) to maintain 10/10 polish
import { 
  Bell, 
  FileCheck, 
  Activity, 
  Sliders, 
  User, 
  Sparkles, 
  MapPin, 
  CheckCircle, 
  ShieldAlert, 
  Settings as SettingsIcon,
  BarChart3,
  HelpCircle,
  Building,
  ArrowRight,
  Info,
  Menu
} from 'lucide-react';

export default function App() {
  // Integrate Dynamic Auth session state
  const { user, isAuthenticated, isLoading } = useAuth();
  
  // Backward compatibility mock role fallback helper
  const [demoRole, setDemoRole] = useState<RoleMode>('APPLICANT');
  const role = isAuthenticated && user ? user.role : demoRole;

  const setRole = (newRole: RoleMode) => {
    setDemoRole(newRole);
  };

  const [activeTab, setActiveTab] = useState<ActiveTab>('Home');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Synced local database states
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [landPlots, setLandPlots] = useState<LandPlot[]>(initialLandPlots);
  const [logs, setLogs] = useState<AuditLog[]>(initialAuditLogs);

  // Global Administrative Criteria Settings
  const [strictSetbackCheck, setStrictSetbackCheck] = useState(true);
  const [forceNemaCheck, setForceNemaCheck] = useState(false);
  const [autoGpsVerify, setAutoGpsVerify] = useState(true);
  const [fastSlaMode, setFastSlaMode] = useState(false);

  // Notifications list
  const [notifications, setNotifications] = useState([
    {
      id: 'NOTIF-1',
      title: 'Geospatial Conflict Check Triggered',
      body: 'Automated coordination matching detected potential western corner vector overlaps at proposed Case APP-2024-8842.',
      type: 'warn',
      time: '12 minutes ago',
      read: false
    },
    {
      id: 'NOTIF-2',
      title: 'Zoning Ordinance Complied',
      body: 'Elena Rodriguez’s Commercial Tech Corridor proposal matched and passed municipal spacing Ordinance 2024-B guidelines.',
      type: 'success',
      time: '1 hour ago',
      read: false
    },
    {
      id: 'NOTIF-3',
      title: 'SLA Warnings Looming',
      body: 'Three residential subdivisions are approaching processing deadline alerts in Sector 7.',
      type: 'system',
      time: '2 hours ago',
      read: false
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleRedirectByRole = (userRole: string) => {
    if (userRole === 'ADMIN') {
      setActiveTab('Dashboard');
    } else if (userRole === 'PLANNER') {
      setActiveTab('Dashboard');
    } else if (userRole === 'TECHNICAL_REVIEWER') {
      setActiveTab('ComplianceChecks');
    } else {
      setActiveTab('Dashboard');
    }
  };

  // Add Log Callback
  const handleAddNewLog = (action: string, target: string, type: 'success' | 'warn' | 'error' | 'system') => {
    const randomId = Math.floor(Math.random() * 9000 + 1000);
    const newLog: AuditLog = {
      id: `LOG-ADD-${randomId}`,
      user: isAuthenticated && user ? user.email : (role === 'APPLICANT' ? 'isaac_citizen' : role === 'PLANNER' ? 'planner_jones' : 'admin_control'),
      action,
      target,
      time: 'Just now',
      ip: '192.168.1.100',
      type
    };

    setLogs(prev => [newLog, ...prev]);
  };

  // Status Clearance updates (Approve, revision, reject)
  const handleUpdateApplicationStatus = (id: string, newStatus: ApplicationStatus, updatedNotes: string[]) => {
    setApplications(prev => prev.map(app => {
      if (app.id === id) {
        return { ...app, status: newStatus, notes: updatedNotes };
      }
      return app;
    }));

    // Dispatch logging record
    handleAddNewLog(
      `updated proposal status to [${newStatus}]`,
      `Case ${id}`,
      newStatus === 'Approved' ? 'success' : newStatus === 'Rejected' ? 'error' : 'warn'
    );
  };

  // Toggle checklist files checked state
  const handleToggleChecklist = (id: string, docKey: 'ownershipDeeds' | 'environmentalImpact' | 'surveyCoordinates') => {
    setApplications(prev => prev.map(app => {
      if (app.id === id) {
        const nextCheck = !app.checkedDocs[docKey];
        const updatedChecked = { ...app.checkedDocs, [docKey]: nextCheck };
        return { ...app, checkedDocs: updatedChecked };
      }
      return app;
    }));

    handleAddNewLog(
      `toggled checkpoint [${docKey}]`,
      `Case ${id}`,
      'system'
    );
  };

  // Submit New proposal wizard callback
  const handleCreateNewProposal = (newApp: Application) => {
    // Append to list
    setApplications(prev => [newApp, ...prev]);
    
    // Log audit event
    handleAddNewLog(
      'registered and submitted new dev blueprint Case',
      newApp.projectName,
      'success'
    );

    // Auto navigate back to dashboard
    setActiveTab('Dashboard');
  };

  // Acknowledge custom notifications
  const handleAcknowledgeNotification = (notifId: string) => {
    setNotifications(prev => prev.map(n => {
      if (n.id === notifId) return { ...n, read: true };
      return n;
    }));

    handleAddNewLog(
      'acknowledged SLA status notification alert',
      `ID ${notifId}`,
      'system'
    );
  };

  // Add customized GIS Land Plot on fly
  const handleAddPlotOnMap = (plot: LandPlot) => {
    setLandPlots(prev => [...prev, plot]);
    handleAddNewLog(
      'demarcated new subdivision parcel vector',
      plot.id,
      'success'
    );
  };

  // Render Page Content Switch Router
  const renderTabContent = () => {
    // PUBLIC VIEW: No Authentication constraints exist for standard landing
    if (activeTab === 'Home') {
      return (
        <HomeView 
          onStartApplication={() => {
            setRole('APPLICANT');
            setActiveTab('Applications');
          }}
          onExploreMap={() => {
            setRole('APPLICANT');
            setActiveTab('Map');
          }}
          onLogin={(selectedRole) => {
            setRole(selectedRole);
            setActiveTab('Dashboard');
          }}
        />
      );
    }

    // AUTHENTICATION GUARD LAYER: Secure views require profile clearance
    if (!isAuthenticated) {
      return (
        <AuthPage 
          onSuccess={(clearedRole) => {
            handleRedirectByRole(clearedRole);
          }}
        />
      );
    }

    // SECURE WORKSPACES VIEWS ROUTING:
    switch (activeTab) {
      case 'Dashboard':
        if (role === 'APPLICANT') {
          return (
            <ApplicantDashboard 
              applications={applications}
              onStartNewApplication={() => setActiveTab('Applications')}
              onExploreMap={() => setActiveTab('Map')}
              onSelectApplication={(id) => {
                setSelectedAppId(id);
                setRole('PLANNER'); // Smoothly guide them to preview the technical case layout as acting Planner!
                setActiveTab('Applications');
              }}
            />
          );
        } else if (role === 'PLANNER') {
          return (
            <PlannerDashboard 
              applications={applications}
              onReviewApplication={(id) => {
                setSelectedAppId(id);
                setActiveTab('Applications'); // Mounts detailed planner review screen
              }}
            />
          );
        } else if (role === 'TECHNICAL_REVIEWER') {
          return (
            <TechnicalReviewerDashboard 
              applications={applications}
              onReviewSubmitted={handleUpdateApplicationStatus}
            />
          );
        } else {
          // ADMIN MODE
          return (
            <SystemDashboard 
              applications={applications}
              logs={logs}
              onAddLog={handleAddNewLog}
              strictSetbackCheck={strictSetbackCheck}
              setStrictSetbackCheck={setStrictSetbackCheck}
              forceNemaCheck={forceNemaCheck}
              setForceNemaCheck={setForceNemaCheck}
              autoGpsVerify={autoGpsVerify}
              setAutoGpsVerify={setAutoGpsVerify}
              fastSlaMode={fastSlaMode}
              setFastSlaMode={setFastSlaMode}
            />
          );
        }

      case 'Applications':
        return (
          <RoleProtectedRoute allowedRoles={['APPLICANT', 'PLANNER']} onRedirectToDashboard={handleRedirectByRole}>
            {role === 'APPLICANT' ? (
              <NewApplicationForm 
                onSubmit={handleCreateNewProposal}
                onCancel={() => setActiveTab('Dashboard')}
              />
            ) : (
              <ApplicationReview 
                application={applications.find(a => a.id === selectedAppId) || applications[0]}
                onUpdateStatus={handleUpdateApplicationStatus}
                onToggleDocCheck={handleToggleChecklist}
                onBack={() => {
                  setSelectedAppId(null);
                  setActiveTab('Dashboard');
                }}
              />
            )}
          </RoleProtectedRoute>
        );

      case 'ComplianceChecks':
        return (
          <RoleProtectedRoute allowedRoles={['TECHNICAL_REVIEWER']} onRedirectToDashboard={handleRedirectByRole}>
            <TechnicalReviewerDashboard 
              applications={applications}
              onReviewSubmitted={handleUpdateApplicationStatus}
            />
          </RoleProtectedRoute>
        );

      case 'Users':
        return (
          <RoleProtectedRoute allowedRoles={['ADMIN']} onRedirectToDashboard={handleRedirectByRole}>
            <AdminUsersView />
          </RoleProtectedRoute>
        );

      case 'Map':
        return (
          <RoleProtectedRoute allowedRoles={['APPLICANT', 'PLANNER', 'TECHNICAL_REVIEWER']} onRedirectToDashboard={handleRedirectByRole}>
            <MapView 
              landPlots={landPlots}
              onAddPlot={handleAddPlotOnMap}
            />
          </RoleProtectedRoute>
        );

      case 'Reports':
        return (
          <RoleProtectedRoute allowedRoles={['ADMIN', 'PLANNER']} onRedirectToDashboard={handleRedirectByRole}>
            <div className="max-w-[1200px] mx-auto p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in-slide">
              <div className="border-b border-slate-200 pb-5">
                <h2 className="text-xl md:text-2xl font-bold text-brand-primary">Analytical Reports Portal</h2>
                <p className="text-xs text-slate-500 mt-1">Export geo-audited compliance charts on registered housing units, rezoning allocations, and municipal deeds.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#465d94]">Approved Subdivision Densities</span>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Historically, <b>Residential R1 high density</b> represents 45% of total development volume this season. Environmental buffer zones remain strictly preserved with 100% boundary clearance offsets.
                  </p>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5 font-sans">
                    <div className="flex justify-between font-semibold"><span>Quarterly Approval Rate:</span> <span>88.2%</span></div>
                    <div className="flex justify-between text-slate-500 text-[11px]"><span>Average setbacks conflict:</span> <span>0.05 meters</span></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 font-sans">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#465d94]">Environmental (NEMA) Compliance Metrics</span>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    In Kampala East districts, 100% of certified commercial developments went through rigorous greywater filtration checkups under Ordinance 2024-B.
                  </p>
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5">
                    <div className="flex justify-between font-semibold"><span>Pending impact studies:</span> <span>02 Cases</span></div>
                    <div className="flex justify-between text-slate-500 text-[11px]"><span>Protected forest buffer overlays:</span> <span>Zero conflicts</span></div>
                  </div>
                </div>
              </div>
            </div>
          </RoleProtectedRoute>
        );

      case 'Notifications':
        return (
          <RoleProtectedRoute allowedRoles={['APPLICANT', 'PLANNER']} onRedirectToDashboard={handleRedirectByRole}>
            <div className="max-w-[800px] mx-auto p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in-slide">
              <div className="border-b border-slate-200 pb-5">
                <h2 className="text-xl md:text-2xl font-bold text-brand-primary">Case Tracking Alert Logs</h2>
                <p className="text-xs text-slate-500 mt-1">Review urgent SLA notifications, automated coordinates warning blocks, and completed deed clearances.</p>
              </div>

              <div className="space-y-4">
                {notifications.map((n) => (
                  <div 
                    key={n.id}
                    className={`p-5 rounded-xl border flex gap-4 items-start shadow-sm transition-all relative ${n.read ? 'bg-white border-slate-200 opacity-60' : 'bg-amber-500/5 border-amber-500/10'}`}
                  >
                    <Bell className={`w-8 h-8 shrink-0 mt-0.5 ${n.type === 'warn' ? 'text-amber-500' : 'text-brand-primary'}`} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-bold text-brand-primary uppercase tracking-wide">{n.title}</h4>
                        <span className="text-[9px] font-mono text-slate-400 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1 max-w-lg">
                        {n.body}
                      </p>
                      
                      {!n.read && (
                        <button
                          onClick={() => handleAcknowledgeNotification(n.id)}
                          className="mt-3.5 px-3 py-1.5 bg-brand-primary text-white rounded text-[9px] font-bold uppercase tracking-wider hover:bg-brand-primary-container transition-colors"
                        >
                          Acknowledge Alert
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </RoleProtectedRoute>
        );

      case 'Settings':
        return (
          <RoleProtectedRoute allowedRoles={['ADMIN']} onRedirectToDashboard={handleRedirectByRole}>
            <div className="max-w-[700px] mx-auto p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in-slide">
              <div className="border-b border-slate-200 pb-5">
                <h2 className="text-xl md:text-2xl font-bold text-brand-primary flex items-center gap-2">
                  <SettingsIcon className="w-5 h-5 text-brand-gold animate-spin" style={{ animationDuration: '8s' }} />
                  Administrative System Settings
                </h2>
                <p className="text-xs text-slate-500 mt-1">Adjust local geo-coordination projections, client credentials configurations, and map layouts presets.</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4 font-sans text-xs">
                <div>
                  <dt className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Standard GIS Map Projection</dt>
                  <dd className="font-semibold text-slate-800 mt-1">EPSG:4326 - WGS 84 (Global Standard GPS)</dd>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <dt className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Signed Representative Planner</dt>
                  <dd className="font-semibold text-slate-800 mt-1">planner_j_mwomberume@im-ipals.gov.land</dd>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <dt className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">Secure Access API Tunnel</dt>
                  <dd className="font-mono text-slate-850 bg-slate-100 p-2 rounded mt-1.5 text-[11px]">
                    https://api-gateway.im-ipals.gov.land:443/secure-v256-tunnel
                  </dd>
                </div>
              </div>
            </div>
          </RoleProtectedRoute>
        );

      default:
        return <div className="p-12 text-center text-slate-400">Section not configured.</div>;
    }
  };

  const isPublicHome = activeTab === 'Home';

  return (
    <div className="min-h-screen bg-brand-background text-[#1c1a17] flex font-sans">
      
      {/* Structural Sidebar - Hidden on the Public Landing Page to keep it clear and spacious */}
      {!isPublicHome && (
        <Sidebar 
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setSelectedAppId(null); // Clear selected if they leave the reviews flow
            setActiveTab(tab);
          }}
          role={role}
          setRole={(newRole) => {
            setRole(newRole);
            setSelectedAppId(null);
          }}
          notificationsCount={unreadCount}
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Main Container Content */}
      <div className="flex-1 min-h-screen flex flex-col overflow-x-hidden">
        
        {/* Secondary Header for Admin pages (Hidden on Public Landing to reduce noise) */}
        {!isPublicHome && (
          <header className="h-16 px-4 md:px-6 bg-white border-b border-light-250 flex items-center justify-between sticky top-0 z-35 bg-white/90 backdrop-blur-md">
            <div className="flex items-center gap-3">
              {/* Hamburger Toggle Button for Responsive Screen Mobile Views */}
              <button
                id="mobile-hamburger-nav-toggle"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="md:hidden p-2 text-slate-700 hover:text-brand-primary hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
                aria-label="Open navigation sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-[#465d94]">
                {/* Desktop breadcrumbs indicators */}
                <span className="hidden sm:inline">IM-IPALS Land System</span>
                <span className="hidden sm:inline">/</span>
                <span className="text-brand-gold">{activeTab} View</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 hidden md:inline">
                acting as <b className="text-brand-primary">{role} Profile</b>
              </span>
              
              {/* Back to Home Button */}
              <button 
                onClick={() => {
                  setSelectedAppId(null);
                  setActiveTab('Home');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-650 hover:text-brand-primary border border-slate-200 hover:border-brand-primary rounded-lg transition-colors"
              >
                Back to Public Portal
              </button>
            </div>
          </header>
        )}

        {/* Dynamic Port Viewport */}
        <div className={`flex-1 ${isPublicHome ? '' : 'p-2 md:p-4 bg-[#f8fafc]'}`}>
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}
