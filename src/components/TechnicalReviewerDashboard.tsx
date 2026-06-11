import React, { useState } from 'react';
import { Application, ApplicationStatus } from '../types';
import { 
  CheckCircle, 
  XCircle, 
  ClipboardCheck, 
  MapPin, 
  AlertTriangle, 
  MessageSquare, 
  Sparkles, 
  CornerDownRight, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface ReviewerDashboardProps {
  applications: Application[];
  onReviewSubmitted: (id: string, recommendation: ApplicationStatus, notes: string[]) => void;
}

export default function TechnicalReviewerDashboard({ 
  applications, 
  onReviewSubmitted 
}: ReviewerDashboardProps) {
  
  // Hardcode assignment mapping or select all pending ones for demonstration
  const reviewerDocs = applications.filter(app => app.status === 'Pending' || app.status === 'Revision Needed');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(reviewerDocs[0]?.id || null);
  const [newComment, setNewComment] = useState('');
  const [outcomeNotes, setOutcomeNotes] = useState<string[]>([]);

  // Local state for checking alignment checkboxes
  const [setbackApproved, setSetbackApproved] = useState(false);
  const [waterwaysOk, setWaterwaysOk] = useState(false);
  const [densityLimitPassed, setDensityLimitPassed] = useState(false);

  const selectedApp = applications.find(a => a.id === selectedDocId);

  // Initializing selected notes
  React.useEffect(() => {
    if (selectedApp) {
      setOutcomeNotes(selectedApp.notes || []);
      // Reset checklists for variety
      setSetbackApproved(selectedApp.checkedDocs.surveyCoordinates);
      setWaterwaysOk(selectedApp.checkedDocs.environmentalImpact);
      setDensityLimitPassed(selectedApp.checkedDocs.ownershipDeeds);
    }
  }, [selectedDocId, selectedApp]);

  const handlePostComment = () => {
    if (!newComment.trim()) return;
    const formatted = `[Technical comments by Reviewer]: ${newComment} (just now)`;
    setOutcomeNotes(prev => [...prev, formatted]);
    setNewComment('');
  };

  const handleRecommendAction = (rec: ApplicationStatus) => {
    if (!selectedDocId) return;
    const updateNotes = [
      ...outcomeNotes,
      `[Technical clearance recommendation]: Recommended for [${rec}] by Technical Inspector on ${new Date().toLocaleDateString()}`
    ];
    onReviewSubmitted(selectedDocId, rec, updateNotes);
    alert(`Technical recommendation [${rec}] successfully dispatched to administrative planners.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-slide" id="reviewer-dashboard">
      
      {/* Sidebar of assigned files (Left column 4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-[10px] font-mono tracking-widest text-slate-400 font-bold uppercase block mb-1">
            Assigned Queue (Technical Division)
          </span>
          <h2 className="text-sm font-bold text-[#1c1a17]">Assigned Case Files</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Select an active GIS proposal boundary checklist to perform legal alignment verification.
          </p>
        </div>

        <div className="space-y-3">
          {reviewerDocs.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-200 text-slate-400">
              Zero pending technical reviews are assigned in your sector.
            </div>
          ) : (
            reviewerDocs.map((app) => (
              <button
                key={app.id}
                onClick={() => setSelectedDocId(app.id)}
                className={`w-full py-4 px-5 rounded-2xl border text-left flex flex-col gap-2 transition-all ${
                  selectedDocId === app.id 
                    ? 'border-brand-primary bg-white shadow' 
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                    {app.id}
                  </span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                    app.priority === 'High' ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {app.priority} Priority
                  </span>
                </div>

                <div className="overflow-hidden">
                  <h4 className="text-xs font-bold text-slate-800 tracking-tight truncate">{app.projectName}</h4>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">Plot area: {app.plotArea}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Review Check Sheets (Right column 8 cols) */}
      <div className="lg:col-span-8">
        {selectedApp ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
            
            {/* Header */}
            <div className="border-b border-slate-100 pb-5">
              <div className="flex items-center gap-2 text-brand-gold text-[10px] uppercase font-bold tracking-widest">
                <Sparkles className="w-4 h-4" />
                <span>Structural GIS Verification Case</span>
              </div>
              <h3 className="text-xl font-bold text-brand-primary tracking-tight mt-1">{selectedApp.projectName}</h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 font-sans">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {selectedApp.location}
              </p>
            </div>

            {/* Layout Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-100 rounded-xl font-sans text-xs">
              <div>
                <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Applicant</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">{selectedApp.fullName}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Development Use Type</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">{selectedApp.landUseType}</dd>
              </div>
            </div>

            {/* Technical Compliance Checksheets */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <ClipboardCheck className="w-4.5 h-4.5 text-brand-gold" />
                <span>Geospatial Compliance Checkpoints</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                <label className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer select-none transition-all ${
                  setbackApproved ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-50 border-slate-200'
                }`}>
                  <input
                    type="checkbox"
                    checked={setbackApproved}
                    onChange={(e) => setSetbackApproved(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 mt-0.5 shrink-0"
                  />
                  <div>
                    <span className="font-bold block text-slate-800 leading-tight">GPS Setback Clearance</span>
                    <span className="text-[10px] text-slate-450 block mt-1">Check boundary vectors match municipal buffer spacings</span>
                  </div>
                </label>

                <label className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer select-none transition-all ${
                  waterwaysOk ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-50 border-slate-200'
                }`}>
                  <input
                    type="checkbox"
                    checked={waterwaysOk}
                    onChange={(e) => setWaterwaysOk(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 mt-0.5 shrink-0"
                  />
                  <div>
                    <span className="font-bold block text-slate-800 leading-tight">NEMA Riverbed Boundary</span>
                    <span className="text-[10px] text-slate-450 block mt-1">Checks that greywater runoff cell points avoid protected plains</span>
                  </div>
                </label>

                <label className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer select-none transition-all ${
                  densityLimitPassed ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-50 border-slate-200'
                }`}>
                  <input
                    type="checkbox"
                    checked={densityLimitPassed}
                    onChange={(e) => setDensityLimitPassed(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 mt-0.5 shrink-0"
                  />
                  <div>
                    <span className="font-bold block text-slate-800 leading-tight">Density Height Allowance</span>
                    <span className="text-[10px] text-slate-450 block mt-1">Verifies height checks match regional zoning guidelines</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Existing Audit Notes */}
            <div className="space-y-3 font-sans">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-brand-gold" />
                <span>Technical Notes & Audits ({outcomeNotes.length})</span>
              </h4>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 max-h-[160px] overflow-y-auto">
                {outcomeNotes.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No notes created for this case folder.</p>
                ) : (
                  outcomeNotes.map((note, index) => (
                    <div key={index} className="text-xs text-slate-650 flex gap-2 items-start">
                      <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-slate-400 shrink-0" />
                      <p className="leading-relaxed">{note}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Record an engineered comment or assessment note..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 px-4 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-brand-primary"
                />
                <button
                  onClick={handlePostComment}
                  className="px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold font-mono tracking-wide transition-colors"
                >
                  APPEND
                </button>
              </div>
            </div>

            {/* Recommendations dispatch actions */}
            <div className="pt-6 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-4">
                <div className="text-left font-sans self-start sm:self-auto">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Dispatch Recommendation</span>
                  <p className="text-[11px] text-slate-550 max-w-sm mt-0.5 leading-tight">Recommended outcomes will route to the planner dashboard for final administrative municipal decisioning.</p>
                </div>

                <div className="flex gap-2 self-end sm:self-auto text-xs w-full sm:w-auto">
                  <button
                    onClick={() => handleRecommendAction('Revision Needed')}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 font-bold uppercase tracking-wide rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    <span>Recommend Revision</span>
                  </button>

                  <button
                    onClick={() => handleRecommendAction('Approved')}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wide rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Recommend Approval</span>
                  </button>

                  <button
                    onClick={() => handleRecommendAction('Rejected')}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold uppercase tracking-wide rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Recommend Rejection</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400" id="reviewer-no-selection">
            <ShieldAlert className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-bold text-slate-700">No Case File Selected</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2">
              Select an architectural or developmental land permit case from the assigned queue to perform compliance evaluation checks.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
