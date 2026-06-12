import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  MapPin, 
  Eye, 
  CheckCircle, 
  XSquare, 
  AlertTriangle, 
  Clock, 
  FileText,
  UploadCloud,
  ChevronRight,
  ShieldCheck,
  Building,
  RefreshCw,
  Sliders,
  Calendar
} from 'lucide-react';
import { Application, ApplicationStatus } from '../types';

interface ApplicantDashboardProps {
  applications: Application[];
  onStartNewApplication: () => void;
  onExploreMap: () => void;
  onSelectApplication: (id: string) => void;
}

export default function ApplicantDashboard({ 
  applications, 
  onStartNewApplication, 
  onExploreMap,
  onSelectApplication 
}: ApplicantDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<string | null>(null);

  // Stats Calculations
  const submittedCount = applications.length;
  const approvedCount = applications.filter(a => a.status === 'Approved').length;
  const reviewCount = applications.filter(a => a.status === 'Pending').length;
  const errorCount = applications.filter(a => a.status === 'Rejected' || a.status === 'Revision Needed').length;

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-center uppercase tracking-wider rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Approved
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-center uppercase tracking-wider rounded-md bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 stroke-[2.5]" /> In Review
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-center uppercase tracking-wider rounded-md bg-rose-50 text-rose-700 border border-rose-200">
            <XSquare className="w-3.5 h-3.5 stroke-[2.5]" /> Rejected
          </span>
        );
      case 'Revision Needed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-center uppercase tracking-wider rounded-md bg-sky-50 text-sky-700 border border-sky-200">
            <AlertTriangle className="w-3.5 h-3.5 stroke-[2.5]" /> Revision Needed
          </span>
        );
    }
  };

  // Diagnostic coordinate trigger simulation
  const runCoordinateTrace = () => {
    setDiagnosing(true);
    setDiagnosticResult(null);
    setTimeout(() => {
      setDiagnosing(false);
      setDiagnosticResult('GSL Trace completed successfully. Vector margins are within 0.05 meters. Verified compliant with Zoning Ord 2024-B.');
    }, 1800);
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.projectName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.trackingId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.projectType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 md:space-y-8 max-w-[1200px] mx-auto p-4 md:p-6 animate-fade-in-slide">
      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-brand-primary">Applicant Land Console</h2>
          <p className="text-xs text-slate-500 mt-1">Submit development plans, track planner milestones, and download official spatial certificates.</p>
        </div>
        
        <button 
          onClick={onStartNewApplication}
          className="flex items-center gap-2 px-5 py-3 bg-brand-primary text-white rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-brand-primary-container active:scale-95 transition-all shadow-md shrink-0"
        >
          <Plus className="w-4 h-4 text-brand-gold" />
          Propose New Development
        </button>
      </div>

      {/* Grid Stats Bar & Coordinate Diagnostic Box */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Core numbers */}
        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-25xl font-mono font-bold text-brand-primary text-2xl">0{submittedCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Total Proposals</div>
            <div className="text-[9px] text-[#2ebd59] font-semibold mt-2 flex items-center gap-1 font-mono">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Fully Synced
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-25xl font-mono font-bold text-emerald-600 text-2xl">0{approvedCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Approved Plans</div>
            <div className="text-[9px] text-emerald-600 font-semibold mt-2 flex items-center gap-1">
              • Official Certs Issued
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-25xl font-mono font-bold text-amber-500 text-2xl">0{reviewCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">In Review Queue</div>
            <div className="text-[9px] text-amber-500 font-semibold mt-2 flex items-center gap-1">
              • Pending Planner Desk
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-25xl font-mono font-bold text-slate-500 text-2xl">0{errorCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Attention Required</div>
            <div className="text-[9px] text-slate-400 font-semibold mt-2 flex items-center gap-1">
              • Resubmittal or Redraft
            </div>
          </div>
        </div>

        {/* Diagnostic coordinates tracer */}
        <div className="bg-brand-primary-container text-white p-5 rounded-xl flex flex-col justify-between border border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-[0.04] whitespace-pre text-[8px] font-mono select-none">
            {`PLOT-Z\nCOORD-XYZ\nGRID-7`}
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-brand-gold-tint" />
              <h4 className="text-xs font-bold uppercase tracking-widest text-white">GIS Vector Diagnosis</h4>
            </div>
            <p className="text-[10px] text-white/75 leading-relaxed mb-4">
              Instantly pre-validate alignment margins of layout boundaries against municipal blueprints.
            </p>
          </div>
          
          <div className="relative z-10">
            {diagnosing ? (
              <div className="text-[10px] text-brand-gold-tint font-mono bg-white/5 p-2 rounded flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> tracing geospatial cells...
              </div>
            ) : diagnosticResult ? (
              <div className="text-[9px] text-emerald-300 font-mono bg-emerald-500/10 border border-emerald-500/20 p-2 rounded relative group-hover:block">
                {diagnosticResult}
                <button onClick={() => setDiagnosticResult(null)} className="text-[8px] block underline hover:text-white mt-1">Clear trace</button>
              </div>
            ) : (
              <button 
                onClick={runCoordinateTrace}
                className="w-full py-2 bg-brand-gold hover:bg-brand-gold/90 text-brand-primary font-bold text-[10px] uppercase tracking-wider rounded transition-colors"
              >
                Run Trace Diagnostic
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Table Segment */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Table Filters */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by Tracking ID or Project title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded p-2 pl-9 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto shrink-0 py-1">
            {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-xs rounded-md font-semibold font-sans border transition-all truncate ${statusFilter === status ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Responsive List Table */}
        <div className="overflow-x-auto">
          {filteredApps.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <p className="text-sm font-semibold">No applications match your search parameters.</p>
              <button onClick={() => { setSearchTerm(''); setStatusFilter('All'); }} className="text-xs text-brand-primary underline mt-2 block mx-auto">Clear all filters</button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[500px] sm:min-w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tracking ID</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Project Name & Type</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Submission Date</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.map((app) => (
                  <tr 
                    key={app.id} 
                    className="hover:bg-slate-50/55 transition-colors cursor-pointer group"
                    onClick={() => onSelectApplication(app.id)}
                  >
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded bg-brand-primary/5 text-brand-primary flex items-center justify-center font-mono text-xs font-bold shrink-0">
                           ID
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 font-mono tracking-wider">{app.trackingId}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{app.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="max-w-[280px]">
                        <p className="text-xs font-bold text-brand-primary truncate group-hover:text-brand-gold transition-colors">{app.projectName}</p>
                        <p className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                          <Building className="w-3 h-3 text-slate-400 shrink-0" /> {app.projectType}
                        </p>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap hidden md:table-cell">
                      <p className="text-xs text-slate-700 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {app.submissionDate}
                      </p>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {getStatusBadge(app.status)}
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectApplication(app.id);
                          }}
                          className="px-3 py-1.5 bg-brand-primary/5 text-brand-primary hover:bg-brand-primary hover:text-white rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                        >
                          <Eye className="w-3 h-3" /> View Detail
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onExploreMap();
                          }}
                          className="px-3 py-1.5 border border-slate-205 text-slate-600 hover:border-brand-primary hover:text-brand-primary bg-white rounded text-[10px] font-bold uppercase tracking-wider transition-all"
                        >
                          Show on Map
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Dynamic informational widget banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200.5 p-6 rounded-xl flex gap-4 items-start shadow-sm">
          <UploadCloud className="w-10 h-10 text-brand-secondary shrink-0 mt-1" />
          <div>
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-brand-primary mb-1">Upload Site Blueprints</h4>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Dragging and dropping CAD plans and landscape maps auto-validates boundary offsets before submitting.
            </p>
            <button onClick={onStartNewApplication} className="text-xs font-bold text-brand-primary hover:text-brand-gold mt-2 flex items-center gap-1">
              Launch File Wizard <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200.5 p-6 rounded-xl flex gap-4 items-start shadow-sm">
          <MapPin className="w-10 h-10 text-brand-gold shrink-0 mt-1" />
          <div>
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-brand-primary mb-1">Verify Zoning Laws</h4>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              Query current municipal zoning ordinances, height limitations, easement boundaries, and altitude rules directly on our full map overlay.
            </p>
            <button onClick={onExploreMap} className="text-xs font-bold text-[#b48d28] hover:text-brand-primary mt-2 flex items-center gap-1">
              Open Master Map <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
