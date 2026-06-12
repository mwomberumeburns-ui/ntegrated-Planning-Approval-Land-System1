import React, { useState } from 'react';
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Building, 
  FileCheck, 
  FileText, 
  CheckSquare, 
  Square, 
  AlertTriangle, 
  Eye, 
  MessageSquare, 
  Send, 
  ThumbsUp, 
  HelpCircle,
  ThumbsDown,
  Compass,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { Application, ApplicationStatus } from '../types';

interface ApplicationReviewProps {
  application: Application;
  onUpdateStatus: (id: string, newStatus: ApplicationStatus, notes: string[]) => void;
  onToggleDocCheck: (id: string, docKey: 'ownershipDeeds' | 'environmentalImpact' | 'surveyCoordinates') => void;
  onBack: () => void;
}

export default function ApplicationReview({ 
  application, 
  onUpdateStatus, 
  onToggleDocCheck,
  onBack 
}: ApplicationReviewProps) {
  const [newNote, setNewNote] = useState('');
  const [notes, setNotes] = useState<string[]>(application.notes || []);
  const [selectedAnnotationPin, setSelectedAnnotationPin] = useState<{ x: number, y: number, text: string } | null>({
    x: 240,
    y: 150,
    text: 'Setback margin too close to West Easement boundary (0.45m conflict detected)'
  });
  const [drawingNote, setDrawingNote] = useState('Click anywhere on the CAD layout below to place technical correction markers.');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    const updated = [...notes, newNote.trim()];
    setNotes(updated);
    setNewNote('');
  };

  const handleBlueprintClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    
    const textPrompt = `Enter blueprint tag/correction at coordinate X:${x}, Y:${y}:`;
    const userText = window.prompt ? window.prompt(textPrompt, "Technical validation conflict") : "Technical validation conflict";
    
    if (userText) {
      setSelectedAnnotationPin({ x, y, text: userText });
      const addedLabel = `[CAD COORD X:${x} Y:${y}]: ${userText}`;
      setNotes(prev => [...prev, addedLabel]);
    }
  };

  const handleSubmitDecision = (decision: ApplicationStatus) => {
    onUpdateStatus(application.id, decision, notes);
    onBack();
  };

  return (
    <div className="max-w-[1200px] mx-auto p-4 md:p-6 space-y-6 animate-fade-in-slide">
      {/* Top Breadcrumb Actions */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-brand-primary uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-brand-gold stroke-[2.5]" />
          Return to Queue
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Reviewing CASE:</span>
          <span className="text-xs font-mono font-bold bg-slate-100 text-brand-primary px-2.5 py-1 rounded">
            {application.id} ({application.trackingId})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Case Metadata & Blueprint Diagram (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Case Details card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-[9px] uppercase font-mono font-extrabold text-brand-gold bg-brand-gold/10 px-2 py-1 rounded">
                  {application.priority} PRIORITY
                </span>
                <h3 className="text-lg font-bold text-brand-primary mt-1">{application.projectName}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" /> Kampala Central Range • {application.location}
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Submitted On</p>
                <p className="text-xs font-semibold text-slate-700">{application.submissionDate}</p>
              </div>
            </div>

            {/* Attributes Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-150 mb-6">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Proposed Use</span>
                <span className="text-xs font-semibold text-slate-800">{application.landUseType}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Total Plot Area</span>
                <span className="text-xs font-semibold text-slate-800 font-mono">{application.plotArea}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Applicant Identity</span>
                <span className="text-xs font-semibold text-slate-800 truncate block" title={application.fullName}>
                  {application.fullName}
                </span>
                <span className="text-[9px] text-slate-400 block font-mono">{application.idNumber}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Contact Email</span>
                <span className="text-xs font-semibold text-slate-800 truncate block" title={application.email}>
                  {application.email}
                </span>
                <span className="text-[9px] text-slate-400 block font-mono">{application.phone}</span>
              </div>
            </div>

            {/* Project Summary Text */}
            <div className="space-y-2">
              <h5 className="text-xs uppercase font-extrabold tracking-wider text-slate-400">Development Proposal Concept Summary</h5>
              <p className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-100 p-3.5 rounded-lg italic">
                &ldquo;{application.summary}&rdquo;
              </p>
            </div>
          </div>

          {/* Blueprint CAD visualizer Section */}
          <div className="bg-slate-900 rounded-xl border border-slate-950 shadow-md p-5 text-white space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-white/10">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-gold-tint flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-brand-gold animate-spin" />
                  CAD Blueprint Vector Overlay
                </h4>
                <p className="text-[10px] text-white/50">{drawingNote}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full"></span>
                <span className="text-[9px] font-mono tracking-widest text-white/60">GSL-128 CALIBRATED</span>
              </div>
            </div>

            {/* Interactive Vector Canvas */}
            <div className="relative bg-slate-950/90 rounded border border-white/5 overflow-hidden flex items-center justify-center min-h-[340px]">
              {/* Overlay Grid lines for HUD look */}
              <div className="absolute inset-0 opacity-[0.07] map-grid pointer-events-none"></div>

              <svg 
                onClick={handleBlueprintClick}
                className="w-full h-auto aspect-[600/340] max-h-[340px] max-w-[600px] cursor-crosshair select-none relative z-10"
                viewBox="0 0 600 340"
              >
                {/* Simulated compass scale */}
                <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="50" y1="10" x2="50" y2="90" stroke="rgba(251, 191, 36, 0.3)" />
                <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(251, 191, 36, 0.3)" />
                <text x="50" y="25" fill="#fbbf24" fontSize="8" textAnchor="middle" fontWeight="bold">N</text>

                {/* Technical land limits dotted paths */}
                <rect x="100" y="60" width="380" height="220" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5,5" />
                <text x="110" y="75" fill="#f43f5e" fontSize="8" fontWeight="bold" opacity="0.8">LEGAL SETBACK ENVELOPE</text>

                {/* Proposed structures building plots */}
                {/* Lot A */}
                <polygon points="120,90 280,100 270,180 140,170" fill="rgba(59, 130, 246, 0.15)" stroke="#3b82f6" strokeWidth="2" />
                {/* Lot B Drainage easement conflict */}
                <polygon points="290,110 440,120 420,240 280,210" fill="rgba(16, 185, 129, 0.15)" stroke="#10b981" strokeWidth="2" />

                {/* Coordinates legends */}
                <text x="125" y="105" fill="#3b82f6" fontSize="8" fontWeight="bold">STRUCTURE UNIT A</text>
                <text x="295" y="130" fill="#10b981" fontSize="8" fontWeight="bold">PROPOSED DRAINAGE / COMM-GRID</text>
                
                {/* Axis indicators */}
                <line x1="0" y1="170" x2="600" y2="170" stroke="rgba(255,255,255,0.04)" />
                <line x1="300" y1="0" x2="300" y2="340" stroke="rgba(255,255,255,0.04)" />

                {/* Active Interactive Pin annotation placement */}
                {selectedAnnotationPin && (
                  <g className="animate-pulse">
                    {/* Ring */}
                    <circle cx={selectedAnnotationPin.x} cy={selectedAnnotationPin.y} r="10" fill="rgba(244, 63, 94, 0.2)" stroke="#f43f5e" strokeWidth="1" />
                    {/* Dot */}
                    <circle cx={selectedAnnotationPin.x} cy={selectedAnnotationPin.y} r="4" fill="#f43f5e" />
                    {/* Visual target pointer */}
                    <line 
                      x1={selectedAnnotationPin.x} 
                      y1={selectedAnnotationPin.y} 
                      x2={selectedAnnotationPin.x + 30} 
                      y2={selectedAnnotationPin.y - 30} 
                      stroke="#fbbf24" 
                      strokeWidth="1.5" 
                    />
                    {/* Floating HUD Tag label */}
                    <rect 
                      x={selectedAnnotationPin.x + 30} 
                      y={selectedAnnotationPin.y - 50} 
                      width="180" 
                      height="30" 
                      rx="3" 
                      fill="#001842" 
                      stroke="#fbbf24" 
                      strokeWidth="1" 
                    />
                    <text 
                      x={selectedAnnotationPin.x + 35} 
                      y={selectedAnnotationPin.y - 32} 
                      fill="#fff" 
                      fontSize="7" 
                      fontWeight="bold"
                    >
                      {selectedAnnotationPin.text.substring(0, 42)}...
                    </text>
                    <text 
                      x={selectedAnnotationPin.x + 160} 
                      y={selectedAnnotationPin.y - 40} 
                      fill="#f43f5e" 
                      fontSize="7" 
                      fontWeight="bold"
                    >
                      X
                    </text>
                  </g>
                )}
              </svg>

              {/* Pin metadata bottom hover display */}
              {selectedAnnotationPin && (
                <div className="absolute bottom-3 left-3 right-3 bg-[#001842]/90 border border-brand-gold/30 p-2.5 rounded text-[10px] flex gap-2 items-center justify-between z-20">
                  <span className="text-white">
                    <span className="text-brand-gold font-bold uppercase tracking-wider font-mono mr-1">CORRECTION CAP:</span> 
                    {selectedAnnotationPin.text}
                  </span>
                  <button 
                    onClick={() => setSelectedAnnotationPin(null)}
                    className="text-white/60 hover:text-rose-400 font-bold px-1.5 py-0.5 hover:bg-white/5 rounded"
                  >
                    CLOSE
                  </button>
                </div>
              )}
            </div>

            {/* Cad calibration stats strip */}
            <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-mono text-white/50 pt-2">
              <div className="bg-white/5 p-1 rounded">X-COORD RANGE: 110.02 - 478.41m</div>
              <div className="bg-white/5 p-1 rounded">ZONING COMPLIANCE: 94.2% PASS</div>
              <div className="bg-white/5 p-1 rounded">MAPPED SCALE: 1 : 5,000 V-CELLS</div>
            </div>
          </div>
        </div>

        {/* Right Side: Compliance Checklist & Decisions and review notes (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Document Verification Checklist Panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#465d94] flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <FileCheck className="w-4 h-4 text-brand-gold" />
              Legalese Checking Deed
            </h4>

            <p className="text-[10px] text-slate-500 leading-normal">
              Planner must visually verify physical document attachments and toggle checking states below:
            </p>

            <div className="space-y-3 pt-2">
              {/* Checklist 1 */}
              <button 
                onClick={() => onToggleDocCheck(application.id, 'ownershipDeeds')}
                className="w-full flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-left"
              >
                {application.checkedDocs.ownershipDeeds ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 select-none" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 select-none" />
                )}
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Property & Land Title Deeds</span>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                    Verify registered deed stamp matches Uganda Land Commission records.
                  </p>
                </div>
              </button>

              {/* Checklist 2 */}
              <button 
                onClick={() => onToggleDocCheck(application.id, 'environmentalImpact')}
                className="w-full flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-left"
              >
                {application.checkedDocs.environmentalImpact ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 select-none" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 select-none" />
                )}
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Environmental Risk File</span>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                    Clearance files certified by the National Environmental Mgmt Authority (NEMA).
                  </p>
                </div>
              </button>

              {/* Checklist 3 */}
              <button 
                onClick={() => onToggleDocCheck(application.id, 'surveyCoordinates')}
                className="w-full flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-left"
              >
                {application.checkedDocs.surveyCoordinates ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 select-none" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 select-none" />
                )}
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Survey Boundary Verification</span>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                    Confirmation of GPS coordinates, elevation matrices, and zero overlay offsets.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Notes and Auditor comments logging list */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-[#465d94] flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <MessageSquare className="w-4 h-4 text-brand-gold" />
              Technical Reviews History
            </h4>

            <div className="space-y-3 max-h-[190px] overflow-y-auto custom-scrollbar pr-1">
              {notes.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">No planner reviews logged yet.</p>
              ) : (
                notes.map((note, index) => (
                  <div key={index} className="text-[10px] bg-slate-50 border border-slate-150 p-2.5 rounded text-slate-600 leading-relaxed font-mono relative">
                    <span className="absolute top-1 right-2 text-slate-300 font-mono text-[8px]">#{index+1}</span>
                    {note}
                  </div>
                ))
              )}
            </div>

            {/* Log short note form */}
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input 
                type="text" 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log internal note or annotation comment..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded p-2 text-[11px] focus:ring-1 focus:ring-brand-primary outline-none"
              />
              <button 
                type="submit" 
                className="w-8 h-8 bg-brand-primary text-white hover:bg-brand-primary-container rounded flex items-center justify-center shrink-0"
                title="Append to review thread"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Core Decision Controls */}
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-primary">Review Decision Action Desk</h4>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Once validations are fully recorded, execute corresponding case directives. Applicants are updated instantly.
            </p>

            <div className="flex flex-col gap-2 pt-1.5">
              {/* Approve */}
              <button
                onClick={() => handleSubmitDecision('Approved')}
                disabled={!application.checkedDocs.ownershipDeeds}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white rounded font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2"
                title="Stripe approve proposed structure"
              >
                <ThumbsUp className="w-4 h-4 text-brand-gold-tint" />
                Clear & Approve Proposal
              </button>

              {/* Request Revision */}
              <button
                onClick={() => handleSubmitDecision('Revision Needed')}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-white animate-spin" style={{ animationDuration: '6s' }} />
                Request Redraft Revision
              </button>

              {/* Reject */}
              <button
                onClick={() => handleSubmitDecision('Rejected')}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-750 text-white rounded font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <ThumbsDown className="w-4 h-4 text-rose-200" />
                Reject Plot Proposal
              </button>
            </div>

            {!application.checkedDocs.ownershipDeeds && (
              <div className="text-[9px] text-amber-600 font-semibold bg-amber-50 rounded p-2 flex gap-1.5 border border-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Approval blocked: Ownership deed documents verification step is required.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
