import React, { useState } from 'react';
import { 
  Building2, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  User, 
  Building, 
  UploadCloud, 
  MapPin, 
  ShieldCheck,
  FileText,
  Trash2
} from 'lucide-react';
import { Application, ApplicationStatus, PriorityLevel } from '../types';

interface NewApplicationFormProps {
  onSubmit: (newApp: Application) => void;
  onCancel: () => void;
}

export default function NewApplicationForm({ onSubmit, onCancel }: NewApplicationFormProps) {
  const [step, setStep] = useState(1);

  // Form Fields State
  const [fullName, setFullName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [projectName, setProjectName] = useState('');
  const [projectType, setProjectType] = useState('Residential Development');
  const [landUseType, setLandUseType] = useState('Residential - High Density');
  const [plotArea, setPlotArea] = useState('0.45 Hectares');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');

  // Loaded mock files
  const [deedsUploaded, setDeedsUploaded] = useState(false);
  const [cadUploaded, setCadUploaded] = useState(false);
  const [termCheck, setTermCheck] = useState(false);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !projectName || !termCheck) return;

    const randomNum = Math.floor(Math.random() * 9000 + 1000);
    const trackingIdNum = Math.floor(Math.random() * 9000 + 1000);
    
    const newApp: Application = {
      id: `APP-2024-${randomNum}`,
      trackingId: `#LP-2023-00${trackingIdNum}`,
      fullName,
      idNumber,
      email,
      phone,
      address,
      projectName,
      projectType,
      submissionDate: 'Just now',
      status: 'Pending',
      priority: Math.random() > 0.5 ? 'High' : 'Medium',
      landUseType,
      plotArea,
      location: location || 'Nile Crescent Zone C',
      summary: summary || 'No custom description provided.',
      notes: ['Awaiting preliminary planner assessment.'],
      checkedDocs: {
        ownershipDeeds: deedsUploaded,
        environmentalImpact: false,
        surveyCoordinates: cadUploaded
      }
    };

    onSubmit(newApp);
  };

  return (
    <div className="max-w-[800px] mx-auto p-4 md:p-6 bg-white border border-slate-200 shadow-xl rounded-xl animate-fade-in-slide">
      {/* Form Wizard Header Banner */}
      <div className="flex justify-between items-center pb-5 mb-8 border-b border-slate-150">
        <div>
          <h3 className="text-lg font-bold text-brand-primary">Propose Land Development Design</h3>
          <p className="text-[11px] text-slate-500 mt-1">Multi-stage CAD layout filing and legal coordinates registration</p>
        </div>
        
        <button 
          onClick={onCancel}
          className="text-xs font-bold text-slate-400 hover:text-rose-500 uppercase tracking-wider flex items-center gap-1 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to list
        </button>
      </div>

      {/* Progress Indicators bar */}
      <div className="flex items-center justify-between mb-10 text-center select-none">
        {[
          { label: 'Applicant Info', icon: User, num: 1 },
          { label: 'Proposal Specs', icon: Building, num: 2 },
          { label: 'Documents CAD', icon: UploadCloud, num: 3 },
          { label: 'Verify Submit', icon: ShieldCheck, num: 4 }
        ].map((s) => {
          const Icon = s.icon;
          const isActive = step >= s.num;
          const isCurrent = step === s.num;
          return (
            <React.Fragment key={s.num}>
              {s.num > 1 && (
                <div className={`flex-1 h-0.5 mx-2 transition-all duration-300 ${step >= s.num ? 'bg-brand-primary' : 'bg-slate-200'}`} />
              )}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs shadow-sm transition-all ${
                  isCurrent 
                    ? 'bg-brand-gold border-brand-gold text-brand-primary ring-4 ring-brand-gold/15' 
                    : isActive 
                      ? 'bg-brand-primary border-brand-primary text-white' 
                      : 'bg-white text-slate-400 border-slate-200'
                }`}>
                  {isActive && step > s.num ? <CheckCircle className="w-4 h-4 stroke-[2.5]" /> : s.num}
                </div>
                <span className={`text-[9px] uppercase font-bold tracking-wider ${isActive ? 'text-brand-primary font-bold' : 'text-slate-400'}`}>
                  {s.label}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Multi-screen form containers */}
      <form onSubmit={handleFormSubmit} className="space-y-6">
        {/* Step 1: Personal Profile details */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in-slide">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary pb-1 border-b border-slate-100">1. Applicant Personal Identity Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Full Legal Name</label>
                <input 
                  required
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Isaac Mwomberume"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">National ID Number (NID)</label>
                <input 
                  required
                  type="text" 
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="e.g. UG-1002-8842X"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Email Address</label>
                <input 
                  required
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="isaac@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Contact Phone Number</label>
                <input 
                  required
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +256 701 884 200"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Physical Registered Address</label>
              <textarea 
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot 15, Nile Crescent, Kampala Central Division"
                className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none resize-none"
              ></textarea>
            </div>
          </div>
        )}

        {/* Step 2: Spec properties list */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in-slide">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary pb-1 border-b border-slate-100">2. Development Proposal Specs</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Proposed Project Title</label>
                <input 
                  required
                  type="text" 
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Horizon Estates Phase II"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Administrative Parcel Ward Location</label>
                <input 
                  required
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Zone 4, Kampala East Boundary"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Development Spec Category</label>
                <select 
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                >
                  <option>Residential Development</option>
                  <option>Commercial Rezoning</option>
                  <option>Infrastructure Extension</option>
                  <option>Agricultural Permissive Works</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider font-mono">Land Use Code Zoning</label>
                <select 
                  value={landUseType}
                  onChange={(e) => setLandUseType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                >
                  <option>Residential - High Density</option>
                  <option>Commercial - Mixed Use</option>
                  <option>Utility Public Works Corridor</option>
                  <option>Conservation - Ecological buffer</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Total Proposed Plot Area</label>
                <input 
                  required
                  type="text" 
                  value={plotArea}
                  onChange={(e) => setPlotArea(e.target.value)}
                  placeholder="e.g. 0.45 Hectares"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Detailed Structural Concept Summary</label>
              <textarea 
                required
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Give a brief breakdown mentioning building layouts, drainage integration, height limits, and green initiatives..."
                className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary outline-none resize-none"
              ></textarea>
            </div>
          </div>
        )}

        {/* Step 3: Document simulated files drop */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in-slide">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary pb-1 border-b border-slate-100 font-sans">3. Document Deeds & CAD Blueprints Attachment</h4>
            <p className="text-[11px] text-slate-400">Securely drop CAD blueprints / Deeds to scan and sync with the Central Registry server:</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Deed Drop box */}
              <div className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all ${deedsUploaded ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}`}>
                {deedsUploaded ? (
                  <>
                    <CheckCircle className="w-10 h-10 text-emerald-600 mb-2" />
                    <span className="text-xs font-bold text-emerald-800">LandTitle_Deeds_Stamped.pdf</span>
                    <button 
                      onClick={() => setDeedsUploaded(false)}
                      className="text-[10px] font-bold text-rose-500 hover:underline mt-4 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove file
                    </button>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
                    <span className="text-xs font-bold text-slate-700">Official Title Registry Deed</span>
                    <p className="text-[9px] text-slate-400 mt-1 max-w-[190px]">Registered under Ministry Lands Stamps (PDF, max 12MB)</p>
                    <button 
                      type="button"
                      onClick={() => setDeedsUploaded(true)}
                      className="mt-4 px-3 py-1.5 bg-brand-primary text-white font-bold text-[9px] uppercase tracking-wider rounded"
                    >
                      Simulate Upload file
                    </button>
                  </>
                )}
              </div>

              {/* CAD blueprint Drop Box */}
              <div className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all ${cadUploaded ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-300 hover:bg-slate-100'}`}>
                {cadUploaded ? (
                  <>
                    <CheckCircle className="w-10 h-10 text-emerald-600 mb-2" />
                    <span className="text-xs font-bold text-emerald-800">GSL_Vector_Layout_FINAL.dwg</span>
                    <button 
                      onClick={() => setCadUploaded(false)}
                      className="text-[10px] font-bold text-rose-500 hover:underline mt-4 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove file
                    </button>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
                    <span className="text-xs font-bold text-slate-700">Vector Coordinates cad / DWG file</span>
                    <p className="text-[9px] text-slate-400 mt-1 max-w-[190px]">Georeferenced survey coords (DWG, DXF formats, max 25MB)</p>
                    <button 
                      type="button"
                      onClick={() => setCadUploaded(true)}
                      className="mt-4 px-3 py-1.5 bg-brand-primary text-white font-bold text-[9px] uppercase tracking-wider rounded"
                    >
                      Simulate Upload file
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Verification checkpoint */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in-slide">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-secondary pb-1 border-b border-slate-100">4. Review Info & Certify accurate coordinate vectors</h4>
            
            {/* Metadata Summary block card */}
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600 space-y-3 font-sans">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-150">
                <div>
                  <span className="block text-[9px] uppercase text-slate-400 font-bold">Applicant Identity</span>
                  <span className="font-bold text-slate-800">{fullName || 'Unspecified'}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-slate-400 font-bold">Project / Location</span>
                  <span className="font-bold text-slate-800">{projectName || 'Unspecified'} • {location || 'Unspecified'}</span>
                </div>
              </div>

              <div>
                <span className="block text-[9px] uppercase text-slate-400 font-bold">Zoning Use / Total Area</span>
                <span className="font-bold text-slate-800">{landUseType} ({plotArea})</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-150">
                <div>
                  <span className="block text-[9px] uppercase text-slate-400 font-bold">Title deeds attached</span>
                  <span className={`font-semibold ${deedsUploaded ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {deedsUploaded ? '✓ Loaded' : '✗ Missing'}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-slate-400 font-bold">CAD geo coordinates attached</span>
                  <span className={`font-semibold ${cadUploaded ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {cadUploaded ? '✓ Loaded' : '✗ Missing'}
                  </span>
                </div>
              </div>
            </div>

            {/* Legal declaration checkbox */}
            <div className="p-4 rounded bg-amber-500/5 border border-amber-500/10 flex items-start gap-3 mt-4">
              <input 
                required
                type="checkbox" 
                checked={termCheck}
                onChange={(e) => setTermCheck(e.target.checked)}
                className="mt-1 shrink-0 bg-white border-amber-400 text-brand-primary outline-none"
              />
              <span className="text-[11px] leading-relaxed text-amber-900 font-semibold">
                I hereby declare and certify that all survey vector points, properties, height indexes, and ownership details submitted here correspond accurately with current land commissioning registers. I understand any overlaps will cause automatic clearance rejection during processing.
              </span>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={step === 1 ? onCancel : handleBack}
            className="px-5 py-2.5 border border-slate-250 text-slate-500 hover:bg-slate-50 font-bold text-xs uppercase tracking-wider rounded transition-all"
          >
            {step === 1 ? 'Cancel Proposal' : 'Previous Step'}
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 bg-brand-primary text-white hover:bg-brand-primary-container font-bold text-xs uppercase tracking-wider rounded transition-all flex items-center gap-1.5"
            >
              Next Step
              <ArrowRight className="w-4 h-4 text-brand-gold" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!termCheck}
              className="px-8 py-2.5 bg-brand-primary text-white hover:bg-brand-primary-container disabled:opacity-50 disabled:hover:bg-brand-primary rounded font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5"
            >
              Verify & Submit Proposal
              <CheckCircle className="w-4 h-4 text-brand-gold stroke-[2.5]" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
