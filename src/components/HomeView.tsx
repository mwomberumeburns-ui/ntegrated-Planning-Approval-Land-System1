import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Mail, 
  Phone, 
  ArrowRight, 
  ShieldCheck, 
  CloudCheck,
  Send,
  CloudLightning,
  Workflow,
  Sparkles,
  Map,
  Users,
  Grid,
  FileText
} from 'lucide-react';
import { RoleMode, ActiveTab } from '../types';

interface HomeViewProps {
  onStartApplication: () => void;
  onExploreMap: () => void;
  onLogin: (role: RoleMode) => void;
}

export default function HomeView({ onStartApplication, onExploreMap, onLogin }: HomeViewProps) {
  // Contact Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('New Application Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setEmail('');
      setMessage('');
    }, 4500);
  };

  return (
    <div className="bg-[#f7f9fc] text-[#191c1e] min-h-screen font-sans">
      {/* Top Navigation Bar */}
      <header className="fixed top-0 w-full z-50 h-16 bg-white/85 backdrop-blur-md shadow-sm border-b border-[#eceef1] px-4 md:px-10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-primary rounded flex items-center justify-center">
            <Building2 className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-brand-primary tracking-tight font-sans">IM-IPALS</span>
        </div>
        
        <nav className="hidden md:flex gap-8">
          <a className="text-brand-primary font-bold border-b-2 border-brand-gold pb-1 text-xs uppercase tracking-wider font-semibold" href="#top">Home</a>
          <button onClick={onExploreMap} className="text-slate-600 hover:text-brand-primary text-xs uppercase tracking-wider font-semibold transition-colors">Map Portal</button>
          <a className="text-slate-600 hover:text-brand-primary text-xs uppercase tracking-wider font-semibold transition-colors" href="#capabilities">Capabilities</a>
          <a className="text-slate-600 hover:text-brand-primary text-xs uppercase tracking-wider font-semibold transition-colors" href="#contact">Contact</a>
        </nav>

        <div className="flex items-center gap-2">
          {/* Direct Workspace Entries to help User evaluate other screens easily */}
          <div className="hidden lg:flex items-center gap-1.5 mr-2 bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => onLogin('APPLICANT')} 
              className="px-2.5 py-1 text-[10px] uppercase font-bold text-slate-700 hover:bg-white rounded transition-all"
            >
              Applicant
            </button>
            <button 
              onClick={() => onLogin('PLANNER')} 
              className="px-2.5 py-1 text-[10px] uppercase font-bold text-slate-700 hover:bg-white rounded transition-all"
            >
              Planner
            </button>
            <button 
              onClick={() => onLogin('ADMIN')} 
              className="px-2.5 py-1 text-[10px] uppercase font-bold text-slate-700 hover:bg-white rounded transition-all"
            >
              Admin
            </button>
          </div>
          <button 
            onClick={() => onLogin('APPLICANT')} 
            className="px-4 py-1.5 text-xs text-brand-primary hover:text-brand-primary-container font-bold uppercase tracking-wider"
          >
            Login
          </button>
          <button 
            onClick={() => onLogin('APPLICANT')} 
            className="px-4 py-2 bg-brand-primary text-white rounded font-bold text-xs uppercase tracking-wider shadow-md hover:bg-brand-primary-container transition-all"
          >
            Register
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-16" id="top">
        <section className="relative min-h-[550px] lg:min-h-[640px] flex items-center justify-center overflow-hidden px-4 md:px-12 bg-gradient-to-b from-[#f2f4f7] to-[#ffffff]">
          {/* Decorative Blueprint Matrix Overlay */}
          <div className="absolute inset-0 opacity-[0.03] map-grid pointer-events-none"></div>
          
          <div className="relative z-10 max-w-4xl text-center flex flex-col items-center">
            <div className="mb-6 animate-bounce inline-flex items-center justify-center p-4 rounded-full bg-brand-primary/5 border border-brand-primary/10">
              <Building2 className="w-12 h-12 text-brand-primary" strokeWidth={1.5} />
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-primary mb-6 leading-tight tracking-tight">
              Integrated Planning Approval & <span className="text-brand-gold">Land System</span>
            </h1>
            
            <p className="text-slate-600 text-base md:text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              Efficient, transparent, and digital land management for sustainable urban development. Empowering citizens and state planning officials with cloud-hosted, high-resolution GIS coordinates.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
              <button 
                onClick={onStartApplication}
                className="w-full sm:w-auto px-8 py-4 bg-brand-primary text-white rounded-lg font-bold text-xs uppercase tracking-wider shadow-lg hover:bg-brand-primary-container active:scale-95 transition-all flex items-center justify-center gap-2 group"
              >
                Submit Application 
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button 
                onClick={onExploreMap}
                className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-300 text-brand-primary rounded-lg font-bold text-xs uppercase tracking-wider shadow-sm hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center gap-2 font-semibold"
              >
                Verify Plot on GIS Map 
                <Map className="w-4 h-4 text-brand-gold stroke-[2]" />
              </button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 md:py-16 bg-brand-primary text-white relative">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl md:text-4xl font-extrabold text-brand-gold-tint mb-1">50k+</div>
                <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-300">Applications Processed</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-extrabold text-brand-gold-tint mb-1">12k+</div>
                <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-300">Approved Developments</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-extrabold text-brand-gold-tint mb-1">100k+</div>
                <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-300">Registered Plots</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-extrabold text-brand-gold-tint mb-1">25k+</div>
                <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-300">Active Users</div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-20 bg-slate-50 border-b border-slate-200" id="capabilities">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-brand-primary">Core Capabilities</h2>
              <p className="text-slate-500 text-sm md:text-base mt-2">The digital infrastructure designed for high-precision, transparent land administration.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">Digital Submission</h3>
                <p className="text-xs text-slate-500 leading-relaxed">End-to-end secure, paperless digital applications for all planning approvals and property mappings.</p>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <Map className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">GIS Mapping</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Interactive geospatial layers with real-time zoning codes, altitude coordinates, and official property boundaries.</p>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">Compliance Checking</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Instant automated pre-validation against environmental restrictions and municipal setback policies.</p>
              </div>

              {/* Card 4 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <CloudLightning className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">Audit Trail Logs</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Immutable system ledger recording every review comment, state change, and clerk authentication to enforce accountability.</p>
              </div>

              {/* Card 5 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <CloudCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">Instant Verification</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Immediate verification widgets for public buyers or banks to check plot dimensions, owner credentials, and validity status.</p>
              </div>

              {/* Card 6 */}
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group hover:-translate-y-1">
                <div className="w-10 h-10 bg-brand-primary/5 text-brand-primary rounded-lg flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-brand-primary mb-2">Multi-User Workspaces</h3>
                <p className="text-xs text-slate-500 leading-relaxed">Separated optimized viewports structured for Applicants, Technical Planners, and System Administrators.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section className="py-20 bg-white">
          <div className="max-w-[1240px] mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
              <div className="max-w-xl">
                <h2 className="text-2xl md:text-3xl font-bold text-brand-primary">Streamlined Workflow</h2>
                <p className="text-slate-500 text-sm mt-2">From initial submission to project commencement, we&apos;ve digitized every critical milestone for transparency.</p>
              </div>
              <div className="mt-4 md:mt-0">
                <span className="text-brand-gold font-bold tracking-widest text-[10px] md:text-xs uppercase font-mono bg-brand-gold/10 px-3 py-1.5 rounded-full">Process 01–04</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              {/* Process connector line on large viewports */}
              <div className="hidden lg:block absolute top-[50px] left-0 right-0 h-0.5 bg-slate-250 z-0"></div>

              {/* Step 1 */}
              <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left bg-white p-4 rounded-lg">
                <div className="w-16 h-16 bg-brand-primary text-white rounded-full flex items-center justify-center mb-4 shadow-md ring-4 ring-[#eceef1]">
                  <FileText className="w-6 h-6 text-brand-gold-tint" />
                </div>
                <h4 className="text-base font-bold text-brand-primary mb-1">1. Submit Application</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Upload site layout blueprints, legal registries, and identity details via the wizard.</p>
              </div>

              {/* Step 2 */}
              <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left bg-white p-4 rounded-lg">
                <div className="w-16 h-16 bg-brand-primary text-white rounded-full flex items-center justify-center mb-4 shadow-md ring-4 ring-[#eceef1]">
                  <Users className="w-6 h-6 text-brand-gold-tint" />
                </div>
                <h4 className="text-base font-bold text-brand-primary mb-1">2. Planner Review</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Government planners evaluate technical coordinate specs and local regulations.</p>
              </div>

              {/* Step 3 */}
              <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left bg-white p-4 rounded-lg">
                <div className="w-16 h-16 bg-brand-primary text-white rounded-full flex items-center justify-center mb-4 shadow-md ring-4 ring-[#eceef1]">
                  <ShieldCheck className="w-6 h-6 text-brand-gold-tint" />
                </div>
                <h4 className="text-base font-bold text-brand-primary mb-1">3. Issue Approvals</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Receive instant digital certificates, approved stamps, and planning deeds.</p>
              </div>

              {/* Step 4 */}
              <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left bg-white p-4 rounded-lg">
                <div className="w-16 h-16 bg-brand-primary text-white rounded-full flex items-center justify-center mb-4 shadow-md ring-4 ring-[#eceef1]">
                  <Grid className="w-6 h-6 text-brand-gold-tint" />
                </div>
                <h4 className="text-base font-bold text-brand-primary mb-1">4. Develop Plot</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Commence secure construction while receiving verified site oversight support.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Partners Section */}
        <section className="py-12 bg-slate-50 border-y border-slate-200">
          <div className="max-w-[1240px] mx-auto px-6 text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-6 font-mono">Trusted by National Authorities & GIS Partners</p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-300">
              <div className="h-10 px-5 bg-slate-200 rounded flex items-center justify-center font-bold text-xs tracking-wider text-slate-700">MINISTRY OF LANDS</div>
              <div className="h-10 px-5 bg-slate-200 rounded flex items-center justify-center font-bold text-xs tracking-wider text-slate-700">GIS-PRO UGANDA</div>
              <div className="h-10 px-5 bg-slate-200 rounded flex items-center justify-center font-bold text-xs tracking-wider text-slate-700">LAND-TRUST AC</div>
              <div className="h-10 px-5 bg-slate-200 rounded flex items-center justify-center font-bold text-xs tracking-wider text-slate-700">URBAN-SYS GLOBAL</div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-20" id="contact">
          <div className="max-w-[1020px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Info */}
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-brand-primary mb-4">Connect with Our Experts</h2>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-8">
                Have specific queries regarding pending land deeds, plot altitude limits, or environmental compliance reviews? Our specialized regional support team is here to assist you through the system.
              </p>

              <div className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span>support@im-ipals.gov.land</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <span>+1 (800) LAND-IM-IPALS</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span>Kampala Central District Authority Plaza, Kampala</span>
                </div>
              </div>
            </div>

            {/* Form card */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xl relative">
              {submitted ? (
                <div className="h-[320px] flex flex-col items-center justify-center text-center animate-fade-in-slide bg-emerald-50/50 p-6 rounded-lg border border-emerald-200">
                  <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-4">
                    <Send className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-emerald-800">Message Dispatched</h3>
                  <p className="text-xs text-emerald-600 mt-1 max-w-xs mx-auto">
                    Your inquiry has been logged in our central registry. A Land Clerk will reach out to you via your email shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Full Name</label>
                      <input 
                        required
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Johnathan Public"
                        className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary focus:border-brand-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Email Address</label>
                      <input 
                        required
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary focus:border-brand-primary outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Inquiry Category</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary focus:border-brand-primary outline-none"
                    >
                      <option>New Application Inquiry</option>
                      <option>Plot Verification Issue</option>
                      <option>Technical GIS Support</option>
                      <option>Corporate Partnership</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-wider">Message</label>
                    <textarea 
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Enter detailed request here..."
                      className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 text-xs focus:ring-1 focus:ring-brand-primary focus:border-brand-primary outline-none resize-none"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-brand-primary text-white rounded font-bold text-xs uppercase tracking-wider hover:bg-brand-primary-container transition-all shadow-md mt-2 flex items-center justify-center gap-2"
                  >
                    Send Message 
                    <Send className="w-3.5 h-3.5 text-brand-gold-tint" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-10 px-6 md:px-12 bg-slate-100 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-[11px] font-bold text-brand-primary tracking-wider uppercase font-mono">IM-IPALS LAND MANAGEMENT AUTHORITY</span>
          <p className="text-xs text-slate-500">© 2026 IM-IPALS Land Authority. Co-developed for high-precision national administrative oversight.</p>
        </div>
        <div className="flex gap-6 text-xs text-slate-500 font-semibold font-sans">
          <a className="hover:text-brand-primary" href="#top">Contact Us</a>
          <a className="hover:text-brand-primary" href="#top">Privacy Policy</a>
          <a className="hover:text-brand-primary" href="#top">Terms of Service</a>
          <button onClick={onExploreMap} className="text-brand-primary font-bold hover:underline">GIS Portal</button>
        </div>
      </footer>
    </div>
  );
}
