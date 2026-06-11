import React, { useState } from 'react';
import { 
  Sliders, 
  Terminal, 
  ShieldCheck, 
  Layers, 
  Clock, 
  AlertTriangle, 
  Activity, 
  UserPlus, 
  CheckCircle, 
  Database, 
  Globe, 
  Search,
  Filter,
  CheckSquare,
  Square,
  Sparkles,
  Info
} from 'lucide-react';
import { AuditLog, Application } from '../types';

interface SystemDashboardProps {
  applications: Application[];
  logs: AuditLog[];
  onAddLog: (action: string, target: string, type: 'success' | 'warn' | 'error' | 'system') => void;
  strictSetbackCheck: boolean;
  setStrictSetbackCheck: (val: boolean) => void;
  forceNemaCheck: boolean;
  setForceNemaCheck: (val: boolean) => void;
  autoGpsVerify: boolean;
  setAutoGpsVerify: (val: boolean) => void;
  fastSlaMode: boolean;
  setFastSlaMode: (val: boolean) => void;
}

export default function SystemDashboard({
  applications,
  logs,
  onAddLog,
  strictSetbackCheck,
  setStrictSetbackCheck,
  forceNemaCheck,
  setForceNemaCheck,
  autoGpsVerify,
  setAutoGpsVerify,
  fastSlaMode,
  setFastSlaMode
}: SystemDashboardProps) {
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'All' | 'success' | 'warn' | 'error' | 'system'>('All');
  
  // Stats
  const activeSystemsUsers = 14;
  const processedToday = applications.filter(a => a.status !== 'Pending').length;
  const databaseSyncRate = 100;

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(logSearch.toLowerCase()) || 
                          log.action.toLowerCase().includes(logSearch.toLowerCase()) || 
                          (log.target && log.target.toLowerCase().includes(logSearch.toLowerCase())) || 
                          log.ip.toLowerCase().includes(logSearch.toLowerCase());
    
    const matchesFilter = logFilter === 'All' || log.type === logFilter;

    return matchesSearch && matchesFilter;
  });

  const getLogTypeBadge = (type: string) => {
    switch (type) {
      case 'success':
        return <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" title="Success audit note" />;
      case 'warn':
        return <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500" title="Warning" />;
      case 'error':
        return <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" title="Critical Exception alert" />;
      case 'system':
        return <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500" title="System automation node" />;
    }
  };

  const handleToggleSetback = () => {
    const next = !strictSetbackCheck;
    setStrictSetbackCheck(next);
    onAddLog(
      `${next ? 'Enabled' : 'Disabled'} Strict boundary setback margin checks`,
      'Global Application rules',
      next ? 'success' : 'warn'
    );
  };

  const handleToggleNema = () => {
    const next = !forceNemaCheck;
    setForceNemaCheck(next);
    onAddLog(
      `${next ? 'Forced' : 'Ignored'} strict environmental impact (NEMA) study checklists`,
      'Citizen forms parameters',
      next ? 'success' : 'warn'
    );
  };

  const handleToggleGps = () => {
    const next = !autoGpsVerify;
    setAutoGpsVerify(next);
    onAddLog(
      `${next ? 'Enabled' : 'Disabled'} Automated CAD parcel coordinates boundary tracer matching`,
      'GIS Map Service API',
      'system'
    );
  };

  const handleToggleSla = () => {
    const next = !fastSlaMode;
    setFastSlaMode(next);
    onAddLog(
      `Switched planning SLA countdown speed to ${next ? 'FAST-TRACK 2H' : 'STANDARD 24H'} mode`,
      'Municipal scheduler queue',
      'success'
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in-slide">
      
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-brand-primary">Control Tower Dashboard</h2>
          <p className="text-xs text-slate-500 mt-1">Configure global land criteria, scan real-time database transactions, toggle SLA parameters, and inspect immutable system audit logs.</p>
        </div>

        <div className="flex gap-2 text-xs font-bold uppercase shrink-0 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-lg items-center">
          <Activity className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>System Integrity status: ONLINE (100% CLEAR)</span>
        </div>
      </div>

      {/* Global Core Admin Stats widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">Active System Users</span>
          <div className="text-2xl font-mono font-bold text-slate-800 mt-1">0{activeSystemsUsers}</div>
          <p className="text-[9px] text-[#2ebd59] font-medium mt-2">• 12 Applicants, 2 Planners</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">Daily API requests Synced</span>
          <div className="text-2xl font-mono font-bold text-[#8b5cf6] mt-1">44,892</div>
          <p className="text-[9px] text-slate-400 font-medium mt-2">• 100% GSL Tunnel Sync Rate</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">SLA Clearances Today</span>
          <div className="text-2xl font-mono font-bold text-emerald-600 mt-1">0{processedToday}</div>
          <p className="text-[9px] text-emerald-600 font-medium mt-2">• Within target limit</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="block text-[9px] uppercase tracking-widest text-slate-400 font-bold">Encrypted DB Clusters</span>
          <div className="text-2xl font-mono font-bold text-brand-primary mt-1">{databaseSyncRate}%</div>
          <p className="text-[9px] text-slate-400 font-medium mt-2">• 256-bit AES protection</p>
        </div>
      </div>

      {/* Two-Column Area: Toggles Parameters Config on Left, Analytics Graphs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT PANEL: Global Toggles configuration list (5 columns) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-150 pb-3">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#465d94] flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-brand-gold" />
              Global System Parameters
            </h4>
            <p className="text-[9.5px] text-slate-500 mt-1">Live toggle compliance assessment criteria parameters used by land planners on submissions.</p>
          </div>

          <div className="space-y-3.5 pt-1.5">
            {/* Setting item 1 */}
            <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Strict setback boundary margins</span>
                <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Automated redline setbacks flag overlapping plot designs with neighbors.</p>
              </div>
              <button 
                type="button"
                onClick={handleToggleSetback}
                className={`py-1 px-2.5 rounded font-bold text-[9px] uppercase tracking-widest shrink-0 transition-colors ${strictSetbackCheck ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
              >
                {strictSetbackCheck ? 'STRICT: ON' : 'STRICT: OFF'}
              </button>
            </div>

            {/* Setting item 2 */}
            <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Force Environmental NEMA studies</span>
                <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Every proposal blocks approval unless environmental risk study file checks are verified.</p>
              </div>
              <button 
                type="button"
                onClick={handleToggleNema}
                className={`py-1 px-2.5 rounded font-bold text-[9px] uppercase tracking-widest shrink-0 transition-colors ${forceNemaCheck ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
              >
                {forceNemaCheck ? 'FORCE ENEMA' : 'OPTIONAL'}
              </button>
            </div>

            {/* Setting item 3 */}
            <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Automated CAD coordinates matching</span>
                <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Auto query GPS maps to test zero margin overlaps with county registries.</p>
              </div>
              <button 
                type="button"
                onClick={handleToggleGps}
                className={`py-1 px-2.5 rounded font-bold text-[9px] uppercase tracking-widest shrink-0 transition-colors ${autoGpsVerify ? 'bg-[#C89B2B] text-[#001842]' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
              >
                {autoGpsVerify ? 'AUTO: ON' : 'AUTO: OFF'}
              </button>
            </div>

            {/* Setting item 4 */}
            <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Accelerated Planning Scheduler (SLA)</span>
                <p className="text-[10px] text-slate-500 leading-normal mt-0.5">Compress planner warning alert clocks down from 24H to speed testing.</p>
              </div>
              <button 
                type="button"
                onClick={handleToggleSla}
                className={`py-1 px-2.5 rounded font-bold text-[9px] uppercase tracking-widest shrink-0 transition-colors ${fastSlaMode ? 'bg-[#001842] text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
              >
                {fastSlaMode ? 'FAST SLA' : 'STANDBY IDLE'}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: High-fidelity Custom SVG Analytics dashboard (7 columns) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-150 pb-3">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#465d94] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-brand-gold" />
              Dynamic Land Analysis Dataviz
            </h4>
            <p className="text-[9.5px] text-slate-500 mt-1">Real-time aggregate chart representing current applications submission velocity in Kampala.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Custom SVG Line Chart representing application trends (7 columns of right) */}
            <div className="md:col-span-7 bg-slate-50 p-4 rounded-xl border border-slate-200 relative">
              <span className="text-[9px] uppercase text-slate-400 font-bold block mb-3 text-center">Submissions trend timeline / Daily</span>
              
              <div className="relative h-[160px] flex items-end justify-between px-2 pt-2 pb-5 border-b border-l border-slate-300">
                {/* Horizontal blueprint lines */}
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-200 border-dashed pointer-events-none"></div>
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-200 border-dashed pointer-events-none"></div>
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-200 border-dashed pointer-events-none"></div>

                {/* SVG Line representation overlay */}
                <svg className="absolute inset-0 w-full h-[160px] overflow-visible pointer-events-none p-4" viewBox="0 0 240 120">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#001842" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#001842" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill Polygon gradient */}
                  <polygon points="0,110 35,60 85,75 140,30 190,45 240,15 240,110" fill="url(#chartGrad)" />
                  
                  {/* Outer line stroke */}
                  <path d="M 0,110 L 35,60 L 85,75 L 140,30 L 190,45 L 240,15" fill="none" stroke="#001842" strokeWidth="2.5" />

                  {/* Marker dots overlay */}
                  <circle cx="35" cy="60" r="3" fill="#C89B2B" />
                  <circle cx="85" cy="75" r="3" fill="#C89B2B" />
                  <circle cx="140" cy="30" r="3" fill="#C89B2B" />
                  <circle cx="190" cy="45" r="3" fill="#C89B2B" />
                  <circle cx="240" cy="15" r="3" fill="#C89B2B" />
                </svg>

                {/* Grid Labels bottom row */}
                <span className="text-[8px] font-mono text-slate-400 absolute bottom-1.5 left-2">MON</span>
                <span className="text-[8px] font-mono text-slate-400 absolute bottom-1.5 left-12">TUE</span>
                <span className="text-[8px] font-mono text-slate-400 absolute bottom-1.5 left-24">WED</span>
                <span className="text-[8px] font-mono text-slate-400 absolute bottom-1.5 left-36">THU</span>
                <span className="text-[8px] font-mono text-slate-400 absolute bottom-1.5 left-48">FRI</span>
              </div>
            </div>

            {/* Custom Pie/Donut SVG Land zoning usage breakdown list on the right (5 columns) */}
            <div className="md:col-span-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-[9px] uppercase text-slate-400 font-bold block mb-4 text-center">Zoning allocation share</span>
              
              <div className="flex justify-center mb-4">
                <svg width="100" height="100" viewBox="0 0 36 36" className="w-16 h-16 transform -rotate-90">
                  {/* Background Circle */}
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#e2e8f0" strokeWidth="3" />
                  
                  {/* Segment: Residential (Emerald 45% = strokeDasharray="45 55") */}
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="3.5" strokeDasharray="45 55" strokeDashoffset="0" />
                  
                  {/* Segment: Commercial (Commercial Blue 30% = strokeDashoffset="-45" strokeDasharray="30 70") */}
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="3.5" strokeDasharray="30 70" strokeDashoffset="-45" />

                  {/* Segment: Utility (Utility Orange 25% = strokeDashoffset="-75" strokeDasharray="25 75") */}
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f97316" strokeWidth="3.5" strokeDasharray="25 75" strokeDashoffset="-75" />
                </svg>
              </div>

              <div className="space-y-1 text-[9px] font-semibold text-slate-600">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#10b981] inline-block"></span> Residential</span>
                  <span className="font-mono font-bold">45%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#3b82f6] inline-block"></span> Commercial</span>
                  <span className="font-mono font-bold">30%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#f97316] inline-block"></span> Utilities</span>
                  <span className="font-mono font-bold">25%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Immutable Stream Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        
        {/* Logs query header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-brand-primary" />
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-brand-primary">Audit Log Ledger</h4>
          </div>

          <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-1 md:max-w-[200px]">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Query logs..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded p-1.5 pl-8 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
              />
            </div>
            
            {/* Type categorization filter */}
            {['All', 'success', 'warn', 'error', 'system'].map((tp) => (
              <button
                key={tp}
                onClick={() => setLogFilter(tp as any)}
                className={`px-3 py-1 text-[10px] rounded border font-semibold uppercase tracking-wider transition-all ${logFilter === tp ? 'bg-[#001842] text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {tp === 'success' ? 'Ok' : tp === 'system' ? 'Sys' : tp}
              </button>
            ))}
          </div>
        </div>

        {/* Action table stream */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px] font-mono text-[10.5px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-sans text-[10px] font-bold uppercase">
                <th className="p-3 w-10">Sync</th>
                <th className="p-3">Audit User</th>
                <th className="p-3">Committed Action Event</th>
                <th className="p-3">Reference Target</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3 text-right">Access Tunnel IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3 text-center">
                    {getLogTypeBadge(log.type)}
                  </td>
                  <td className="p-3 font-bold text-slate-700">
                    {log.user}
                  </td>
                  <td className="p-3 text-slate-600">
                    {log.action}
                  </td>
                  <td className="p-3 text-[#465d94]">
                    {log.target || 'N/A'}
                  </td>
                  <td className="p-3 text-slate-400">
                    {log.time}
                  </td>
                  <td className="p-3 text-right font-mono text-slate-500">
                    {log.ip}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
