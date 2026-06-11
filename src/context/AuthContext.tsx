import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  role: 'ADMIN' | 'PLANNER' | 'TECHNICAL_REVIEWER' | 'APPLICANT';
  is_active: boolean;
  is_email_verified: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: number;
  user_id: number;
  action: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  activityLogs: ActivityLog[];
  login: (email: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; message?: string }>;
  registerUser: (formData: any) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateProfile: (fullName: string, phoneNumber: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  verifyEmail: () => Promise<{ success: boolean; message: string }>;
  resetPasswordRequest: (email: string) => Promise<{ success: boolean; message: string }>;
  triggerManualAutoLogout: () => void;
  // Admin only functions
  adminGetUsers: () => Promise<any>;
  adminCreateUser: (formData: any) => Promise<any>;
  adminToggleUserActive: (userId: number) => Promise<any>;
  adminDeleteUser: (userId: number) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Token verify timer
  const refreshTimerRef = useRef<number | null>(null);

  // Initialize Auth details from storage
  useEffect(() => {
    async function initializeAuth() {
      const storedToken = localStorage.getItem('ipals_access_token') || sessionStorage.getItem('ipals_access_token');
      const storedRefresh = localStorage.getItem('ipals_refresh_token') || sessionStorage.getItem('ipals_refresh_token');

      if (storedToken && storedRefresh) {
        try {
          // Attempt to fetch profile with token
          const res = await fetch('/api/auth/profile', {
            headers: {
              'Authorization': `Bearer ${storedToken}`
            }
          });

          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            setToken(storedToken);
            setRefreshToken(storedRefresh);
            setIsAuthenticated(true);
            if (data.security_logs) {
              setActivityLogs(data.security_logs);
            }
            // Start silent refreshing loop
            setupRefreshInterval(storedToken);
          } else if (res.status === 401) {
            // Attempt auto refresh with storedRefresh
            await performTokenRefresh(storedRefresh);
          }
        } catch (e) {
          console.error("Auth init failed, working in local standalone mode instead.", e);
        }
      }
      setIsLoading(false);
    }
    initializeAuth();

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
  }, []);

  // Set up interval to refresh tokens 1 minute before access token expiry (access tokens generally set to 15m)
  const setupRefreshInterval = (accessToken: string) => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);

    try {
      // Decode JWT payload (part 2) to get expiration time
      const parts = accessToken.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        const expTimestamp = payload.exp * 1000; // in ms
        const timeUntilExpiry = expTimestamp - Date.now();
        
        // Refresh token 60 seconds before it expires
        const refreshTime = Math.max(timeUntilExpiry - 60000, 5000);
        
        refreshTimerRef.current = window.setTimeout(async () => {
          const activeRefresh = localStorage.getItem('ipals_refresh_token') || sessionStorage.getItem('ipals_refresh_token');
          if (activeRefresh) {
            await performTokenRefresh(activeRefresh);
          }
        }, refreshTime);
      }
    } catch (e) {
      console.warn("Failed to schedule auto-refresh timer.", e);
    }
  };

  const performTokenRefresh = async (rToken: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: rToken })
      });

      if (res.ok) {
        const data = await res.json();
        const persists = !!localStorage.getItem('ipals_access_token');
        const storage = persists ? localStorage : sessionStorage;

        storage.setItem('ipals_access_token', data.access_token);
        storage.setItem('ipals_refresh_token', data.refresh_token);

        setToken(data.access_token);
        setRefreshToken(data.refresh_token);
        setIsAuthenticated(true);

        // Fetch User Profile
        const profileRes = await fetch('/api/auth/profile', {
          headers: { 'Authorization': `Bearer ${data.access_token}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setUser(profileData.user);
          if (profileData.security_logs) {
            setActivityLogs(profileData.security_logs);
          }
        }
        setupRefreshInterval(data.access_token);
        return true;
      } else {
        // Refresh has expired or invalid -> logout completely
        triggerManualAutoLogout();
        return false;
      }
    } catch (e) {
      console.error("Refresh token rotation failed:", e);
      return false;
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean) => {
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember_me: rememberMe })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Verification rejected.');
      }

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('ipals_access_token', data.access_token);
      storage.setItem('ipals_refresh_token', data.refresh_token);

      setToken(data.access_token);
      setRefreshToken(data.refresh_token);
      setUser(data.user);
      setIsAuthenticated(true);
      
      const profileRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${data.access_token}` }
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        if (profileData.security_logs) {
          setActivityLogs(profileData.security_logs);
        }
      }

      setupRefreshInterval(data.access_token);
      return { success: true };
    } catch (e: any) {
      setError(e.message || 'Connection failure to auth server.');
      return { success: false, message: e.message || 'Connection failed.' };
    }
  };

  const registerUser = async (formData: any) => {
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: formData.fullName,
          email: formData.email,
          phone_number: formData.phoneNumber,
          password: formData.password,
          confirm_password: formData.confirmPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Registration request failed.' };
    }
  };

  const logout = async () => {
    const activeToken = token;
    
    // Clear state before api triggers to prevent flickering
    localStorage.removeItem('ipals_access_token');
    localStorage.removeItem('ipals_refresh_token');
    sessionStorage.removeItem('ipals_access_token');
    sessionStorage.removeItem('ipals_refresh_token');
    
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setActivityLogs([]);
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);

    if (activeToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${activeToken}` }
        });
      } catch (e) {
        console.warn("Logout request skipped by auth server.", e);
      }
    }
  };

  const triggerManualAutoLogout = () => {
    localStorage.removeItem('ipals_access_token');
    localStorage.removeItem('ipals_refresh_token');
    sessionStorage.removeItem('ipals_access_token');
    sessionStorage.removeItem('ipals_refresh_token');
    
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setActivityLogs([]);
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    setError("Your session expired. Please log back in.");
  };

  const updateProfile = async (fullName: string, phoneNumber: string) => {
    try {
      const res = await fetch('/api/auth/update-profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ full_name: fullName, phone_number: phoneNumber })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setUser(data.user);
      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Network failure updating profile.' };
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          current_password: currentPassword, 
          new_password: newPassword,
          confirm_new_password: newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Failure changing password.' };
    }
  };

  const verifyEmail = async () => {
    try {
      const res = await fetch('/api/auth/trigger-email-verify', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Trigger profile refresh
      const profileRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setUser(profileData.user);
        if (profileData.security_logs) {
          setActivityLogs(profileData.security_logs);
        }
      }

      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Verification connection failed.' };
    }
  };

  const resetPasswordRequest = async (email: string) => {
    try {
      const res = await fetch('/api/auth/password-reset-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Reset server offline.' };
    }
  };

  // --- ADMIN CAPABILITIES (Communicates directly with Admin endpoints) ---
  const adminGetUsers = async () => {
    try {
      const res = await fetch('/api/auth/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await res.json();
    } catch (e) {
      return { users: [], activity_logs: [] };
    }
  };

  const adminCreateUser = async (formData: any) => {
    try {
      const res = await fetch('/api/auth/admin/create-user', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      return await res.json();
    } catch (e) {
      return { message: 'Network connection failed.' };
    }
  };

  const adminToggleUserActive = async (userId: number) => {
    try {
      const res = await fetch(`/api/auth/admin/toggle-active/${userId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await res.json();
    } catch (e) {
      return { message: 'Network connection failed.' };
    }
  };

  const adminDeleteUser = async (userId: number) => {
    try {
      const res = await fetch(`/api/auth/admin/delete-user/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await res.json();
    } catch (e) {
      return { message: 'Deletion connection failed.' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      refreshToken,
      isAuthenticated,
      isLoading,
      error,
      activityLogs,
      login,
      registerUser,
      logout,
      updateProfile,
      changePassword,
      verifyEmail,
      resetPasswordRequest,
      triggerManualAutoLogout,
      adminGetUsers,
      adminCreateUser,
      adminToggleUserActive,
      adminDeleteUser
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be styled inside an AuthProvider wrap.');
  }
  return context;
}
