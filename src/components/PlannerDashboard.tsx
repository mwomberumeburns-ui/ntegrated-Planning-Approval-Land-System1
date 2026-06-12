import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  Layers, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  ClipboardList,
  AlertCircle,
  FileSearch,
  UserCheck
} from 'lucide-react';
import { Application, PriorityLevel } from '../types';

interface PlannerDashboardProps {
  applications: Application[];
  onReviewApplication: (id: string) => void;
}

export default function PlannerDashboard({ 
  applications, 
  onReviewApplication 
}: PlannerDashboardProps) {
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | PriorityLevel>('All');

  // Calculates items in current queue
  const pendingCount = applications.filter(a => a.status === 'Pending').length;
  const highPriorityCount = applications.filter(a => a.status === 'Pending' && a.priority === 'High').length;
  const needRevisionCount = applications.filter(a => a.status === 'Revision Needed').length;

  const getPriorityBadge = (priority: PriorityLevel) => {
    switch (priority) {
      case 'High':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
            High Priority
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-201">
            Medium Priority
          </span>
        );
      case 'Low':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Low Priority
          </span>
        );
    }
  };

  const filteredQueue = applications.filter(app => {
    // Only show pending applications or those under revision as active queue
    const isInQueue = app.status === 'Pending' || app.status === 'Revision Needed';
    const matchesSearch = app.fullName.toLowerCase().includes(search.toLowerCase()) || 
                          app.id.toLowerCase().includes(search.toLowerCase()) ||
                          app.projectType.toLowerCase().includes(search.toLowerCase()) ||
                          app.projectName.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter === 'All' || app.priority === priorityFilter;
    
    return isInQueue && matchesSearch && matchesPriority;
  });

  return (
    <div className="space-y-6 md:space-y-8 max-w-[1200px] mx-auto p-4 md:p-6 animate-fade-in-slide">
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-brand-primary">Technical Review Queue</h2>
          <p className="text-xs text-slate-500 mt-1">Review applicant blueprints, confirm GIS legal boundaries, and record planning endorsements.</p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-amber-500/5 border border-amber-500/10 rounded-lg text-amber-800 text-xs font-semibold px-3 py-2">
          <Clock className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
          <span>Average review SLA time: 14.2 Hours</span>
        </div>
      </div>

      {/* SLA Queue Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Total Cases in Queue</span>
            <div className="text-2xl font-mono font-bold text-brand-primary mt-1">0{pendingCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-brand-primary/5 text-brand-primary flex items-center justify-center">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Critical High Priority Cases</span>
            <div className="text-2xl font-mono font-bold text-rose-600 mt-1">0{highPriorityCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Redrafted Revision cases</span>
            <div className="text-2xl font-mono font-bold text-sky-600 mt-1">0{needRevisionCount}</div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
            <FileSearch className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Queue Core Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Table Filters header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by Applicant, case ID, or project title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded p-2 pl-9 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
            />
          </div>

          <div className="flex gap-2 items-center w-full md:w-auto overflow-x-auto py-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5" /> Priority filter:
            </span>
            {['All', 'High', 'Medium', 'Low'].map((pr) => (
              <button
                key={pr}
                onClick={() => setPriorityFilter(pr as any)}
                className={`px-3 py-1 text-xs rounded-md font-semibold border transition-all truncate ${priorityFilter === pr ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {pr}
              </button>
            ))}
          </div>
        </div>

        {/* List of Applications awaiting planner feedback */}
        <div className="overflow-x-auto">
          {filteredQueue.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <FileSearch className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold">Your planner queue is currently empty.</p>
              <p className="text-xs text-slate-400 mt-1">Excellent! All pending cases are fully processed under SLAs.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[500px] sm:min-w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Priority</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Applicant & NID ID</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Project Proposal Name</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Proposed Use</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Date Submitted</th>
                  <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQueue.map((app) => (
                  <tr 
                    key={app.id}
                    className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                    onClick={() => onReviewApplication(app.id)}
                  >
                    {/* Priority badge */}
                    <td className="p-4 whitespace-nowrap">
                      {getPriorityBadge(app.priority)}
                    </td>

                    {/* Applicant & tracking identification */}
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {app.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{app.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{app.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Project Proposal Name */}
                    <td className="p-4">
                      <div className="max-w-[260px]">
                        <p className="text-xs font-bold text-brand-primary truncate group-hover:text-brand-gold transition-colors">{app.projectName}</p>
                        <p className="text-[10px] text-slate-400 font-mono tracking-wider">{app.trackingId}</p>
                      </div>
                    </td>

                    {/* Proposed Land Use */}
                    <td className="p-4 whitespace-nowrap hidden sm:table-cell">
                      <div>
                        <p className="text-xs text-slate-700 font-medium">{app.projectType}</p>
                        <p className="text-[10px] text-slate-400">{app.landUseType}</p>
                      </div>
                    </td>

                    {/* Date Submitted with dynamic alarm */}
                    <td className="p-4 whitespace-nowrap hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{app.submissionDate}</span>
                      </div>
                    </td>

                    {/* Review application button trigger */}
                    <td className="p-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onReviewApplication(app.id);
                        }}
                        className="px-3.5 py-1.5 bg-brand-primary text-white rounded text-[10px] uppercase tracking-wider font-extrabold shadow-sm hover:bg-brand-primary-container active:scale-95 transition-all flex items-center gap-1 inline-flex"
                      >
                        Review Case
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Internal Compliance Directives reminder cards */}
      <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
        <div className="flex gap-3 items-start">
          <Layers className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
          <div>
            <h5 className="text-xs uppercase font-extrabold tracking-wider text-brand-primary">Technical Compliance Notice</h5>
            <p className="text-[11.5px] text-slate-500 mt-1 leading-relaxed">
              Verify legal ownership proof certificates and environmental risk files prior to stamping official clearance. Real-time GPS surveys submitted via digital API formats are automatically checked for overlapping parcels with adjacent land trusts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
