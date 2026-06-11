import React, { useState, useEffect } from 'react';
import { useAuth, UserProfile, ActivityLog } from '../context/AuthContext';
import { 
  UserPlus, 
  Trash2, 
  ToggleLeft, 
  ToggleRight, 
  ShieldCheck, 
  Users, 
  History, 
  AlertCircle,
  Mail,
  Phone,
  Shield,
  Activity,
  User,
  KeyRound,
  CheckCircle,
  XCircle,
  Sparkles
} from 'lucide-react';

export default function AdminUsersView() {
  const { 
    adminGetUsers, 
    adminCreateUser, 
    adminToggleUserActive, 
    adminDeleteUser,
    user: currentUser
  } = useAuth();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'PLANNER' | 'TECHNICAL_REVIEWER' | 'APPLICANT'>('PLANNER');
  const [password, setPassword] = useState('');

  const [formError, setFormError] = useState<string | null>(null);

  const fetchUsersAndLogs = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await adminGetUsers();
      if (data && data.users) {
        setUsers(data.users);
      }
      if (data && data.activity_logs) {
        setLogs(data.activity_logs);
      }
    } catch (e) {
      setErrorMsg("Failed to query workspace users. Ensure the fullstack server is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndLogs();
  }, []);

  const handleToggleState = async (id: number) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await adminToggleUserActive(id);
    if (res && res.success) {
      setSuccessMsg(res.message);
      fetchUsersAndLogs();
    } else {
      setErrorMsg(res?.message || "Operation failed.");
    }
  };

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete User '${name}'? This action cannot be undone.`)) {
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await adminDeleteUser(id);
    if (res && res.success) {
      setSuccessMsg(res.message);
      fetchUsersAndLogs();
    } else {
      setErrorMsg(res?.message || "Deletion failed.");
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMsg(null);

    if (!fullName || !email) {
      setFormError("Full Name and Email fields are strictly required.");
      return;
    }

    // Password strength check
    if (password) {
      if (password.length < 8) {
        setFormError("Password must be at least 8 characters long.");
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setFormError("Password must contain at least one uppercase letter (A-Z).");
        return;
      }
      if (!/[a-z]/.test(password)) {
        setFormError("Password must contain at least one lowercase letter (a-z).");
        return;
      }
      if (!/\d/.test(password)) {
        setFormError("Password must contain at least one numeric digit (0-9).");
        return;
      }
    }

    const payload = {
      full_name: fullName,
      email,
      phone_number: phone || null,
      role,
      password: password || undefined
    };

    const res = await adminCreateUser(payload);
    if (res && res.success) {
      setSuccessMsg(res.message);
      setIsAddingUser(false);
      // Reset form
      setFullName('');
      setEmail('');
      setPhone('');
      setRole('PLANNER');
      setPassword('');
      fetchUsersAndLogs();
    } else {
      setFormError(res?.message || "Failed to create user account.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-slide" id="admin-users-view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-brand-primary flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-gold" />
            Clearance & User Accounts
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Provision roles, manage status toggles, track system activations, and audit credentials.
          </p>
        </div>

        <button
          onClick={() => setIsAddingUser(!isAddingUser)}
          className="px-4 py-2 bg-brand-primary text-white hover:bg-brand-primary/95 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto transition-colors shadow"
        >
          <UserPlus className="w-4 h-4 text-brand-gold" />
          <span>{isAddingUser ? 'Hide Provision Panel' : 'Provision User Account'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 shrink-0 text-emerald-500" />
          <span><b>Success:</b> {successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-250 rounded-xl text-xs text-rose-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <span><b>Error:</b> {errorMsg}</span>
        </div>
      )}

      {/* Provision Form Slide-down */}
      {isAddingUser && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md max-w-2xl">
          <h3 className="text-xs font-bold uppercase tracking-widest text-brand-secondary mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-gold" />
            New Account Provision Wizard
          </h3>

          <form onSubmit={handleCreateUserSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-600 uppercase tracking-wider block">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Elena Sylvia Rodriguez"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 uppercase tracking-wider block">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. elena@rodriguez.dev"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 uppercase tracking-wider block">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +256 701 884200"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-brand-primary outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-600 uppercase tracking-wider block">System Clearance Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-brand-primary bg-white outline-none"
                >
                  <option value="PLANNER">PLANNER</option>
                  <option value="TECHNICAL_REVIEWER">TECHNICAL REVIEWER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="APPLICANT">APPLICANT</option>
                </select>
              </div>

              <div className="col-span-1 md:col-span-2 space-y-1">
                <label className="font-bold text-slate-600 uppercase tracking-wider block flex justify-between">
                  <span>Custom Password</span>
                  <span className="text-[10px] text-slate-400 font-normal">Leave blank for default credentials (IPALSPlanner11!) </span>
                </label>
                <input
                  type="password"
                  placeholder="Create password meeting criteria..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-1 focus:ring-brand-primary outline-none"
                />
                <p className="text-[9px] text-slate-400 leading-tight pt-1">
                  <b>Rules:</b> 8+ characters, at least 1 uppercase letter, 1 lowercase letter, and 1 digit numeric.
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-700">
                <b>Provisioning Blocked:</b> {formError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-lg transition-colors"
              >
                Authorize & Launch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User Accounts List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Authorized Clearances List</h3>
          <span className="text-[10px] font-mono bg-slate-250 text-slate-650 px-2.5 py-0.5 rounded-full font-bold">
            {users.length} Database Accounts
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-medium">
            <div className="w-8 h-8 border-2 border-brand-primary border-t-transparent mx-auto rounded-full animate-spin mb-3"></div>
            Loading IM-IPALS system registries...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-3.5 px-6">Identified Profile / User</th>
                  <th className="py-3.5 px-6">Clearance Role</th>
                  <th className="py-3.5 px-6">Verification</th>
                  <th className="py-3.5 px-6">Last login activity</th>
                  <th className="py-3.5 px-6">Account Status</th>
                  <th className="py-3.5 px-6 text-right">Administrative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-brand-primary text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            {u.full_name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 text-xs flex items-center gap-1">
                              {u.full_name}
                              {isSelf && (
                                <span className="bg-brand-gold-tint text-brand-primary text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded">
                                  You
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-slate-350" />
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' :
                          u.role === 'PLANNER' ? 'bg-amber-100 text-amber-700' :
                          u.role === 'TECHNICAL_REVIEWER' ? 'bg-sky-100 text-sky-700' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          <Shield className="w-3 h-3 block" />
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-md font-mono font-bold text-[10px] ${
                          u.is_email_verified ? 'bg-emerald-50 text-emerald-650' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {u.is_email_verified ? 'VERIFIED' : 'PENDING'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-mono text-[10px]">
                        {u.last_login_at ? (
                          new Date(u.last_login_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        ) : (
                          <span className="italic text-slate-350">Never tracked</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={() => !isSelf && handleToggleState(u.id)}
                          disabled={isSelf}
                          className={`flex items-center gap-1.5 text-[10px] font-bold uppercase transition-opacity ${
                            isSelf ? 'opacity-55 cursor-not-allowed text-slate-400' : 'hover:opacity-80'
                          }`}
                          title={isSelf ? "Self deactivation is prevented" : "Click to toggle activation state"}
                        >
                          {u.is_active ? (
                            <>
                              <ToggleRight className="w-5 h-5 text-emerald-500 shrink-0" />
                              <span className="text-emerald-600">Active</span>
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="w-5 h-5 text-slate-300 shrink-0" />
                              <span className="text-slate-400">Suspended</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => !isSelf && handleDeleteUser(u.id, u.full_name)}
                          disabled={isSelf}
                          className={`p-1.5 rounded-lg border border-slate-100 text-rose-500 transition-colors ${
                            isSelf ? 'opacity-30 cursor-not-allowed' : 'hover:bg-rose-50 hover:border-rose-100'
                          }`}
                          title={isSelf ? "Self deletion prohibited" : "Permanently delete system account"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Access Activity Audit Logs Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <History className="w-4 h-4 text-brand-gold" />
            User System Access Activity Logs
          </h3>
          <span className="text-[10px] bg-slate-250 text-slate-650 font-bold px-2.5 py-0.5 rounded-full font-mono">
            {logs.length} Live Items
          </span>
        </div>

        <div className="p-4 overflow-y-auto max-h-[350px] font-mono text-xs divide-y divide-slate-100">
          {logs.length === 0 ? (
            <div className="py-8 text-center text-slate-350 italic">
              No authenticated login activity session tracks created yet.
            </div>
          ) : (
            logs.map((log: any) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-2">
                <div className="flex items-start gap-2.5">
                  <Activity className={`w-4 h-4 mt-0.5 shrink-0 ${
                    log.action.includes('success') ? 'text-emerald-500' :
                    log.action.includes('failed') ? 'text-rose-500' : 'text-slate-400'
                  }`} />
                  <div>
                    <span className="font-bold text-slate-700">Account: </span>
                    <span className="text-slate-900 bg-slate-100 px-1 rounded-sm">{log.email || 'System'}</span>
                    <span className="text-slate-500"> performed </span>
                    <span className={`font-semibold ${
                      log.action.includes('success') ? 'text-emerald-600' :
                      log.action.includes('failed') ? 'text-rose-600' : 'text-brand-primary'
                    }`}>
                      {log.action.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[10px] text-slate-400 shrink-0 self-end sm:self-auto">
                  <span>IP: {log.ip_address}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
