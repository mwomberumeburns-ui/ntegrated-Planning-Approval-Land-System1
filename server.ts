import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

const PORT = 3000;
const SECRET_KEY = "super-secret-ipals-encryption-token-2026";
const DB_FILE = path.join(process.cwd(), ".ipals-db.json");

// Helper to Hash passwords using pbkdf2
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    const hex = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
    return hash === hex;
  } catch {
    return false;
  }
}

// Custom JWT Helpers using HMAC SHA256 (Native compliance with pyjwt)
function signToken(payload: object, durationSeconds: number): string {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + durationSeconds;
  const fullPayload = { ...payload, exp };
  
  const b64Header = Buffer.from(JSON.stringify(header)).toString("base64url");
  const b64Payload = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  
  const signatureInput = `${b64Header}.${b64Payload}`;
  const signature = crypto.createHmac("sha256", SECRET_KEY).update(signatureInput).digest("base64url");
  
  return `${signatureInput}.${signature}`;
}

function decodeToken(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const signatureInput = `${header}.${payload}`;
    const expectedSignature = crypto.createHmac("sha256", SECRET_KEY).update(signatureInput).digest("base64url");
    
    if (signature !== expectedSignature) return null;
    
    const decodedPayload = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (decodedPayload.exp * 1000 < Date.now()) {
      return "Expired";
    }
    return decodedPayload;
  } catch {
    return null;
  }
}

// Password rules checking: 8+ length, 1 upper, 1 lower, 1 digit
function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: "Password must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one uppercase letter." };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one lowercase letter." };
  }
  if (!/\d/.test(password)) {
    return { valid: false, message: "Password must contain at least one numeric digit." };
  }
  return { valid: true };
}

interface UserSchema {
  id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  password_hash: string;
  role: 'ADMIN' | 'PLANNER' | 'TECHNICAL_REVIEWER' | 'APPLICANT';
  is_active: boolean;
  is_email_verified: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ActionLogSchema {
  id: number;
  user_id: number;
  action: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
}

interface DbSchema {
  users: UserSchema[];
  logs: ActionLogSchema[];
}

// Load persist database
function loadDb(): DbSchema {
  if (fs.existsSync(DB_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    } catch {
      // Fallback
    }
  }

  // Create default initial data
  const defaultDb: DbSchema = {
    users: [
      {
        id: 1,
        full_name: "Isaac Newton Admin",
        email: "admin@im-ipals.gov.land",
        phone_number: "+256 701 884 201",
        password_hash: hashPassword("AdminP@ss123"),
        role: "ADMIN",
        is_active: true,
        is_email_verified: true,
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 2,
        full_name: "Planner Mwomberume",
        email: "planner@im-ipals.gov.land",
        phone_number: "+256 701 884 202",
        password_hash: hashPassword("PlannerP@ss123"),
        role: "PLANNER",
        is_active: true,
        is_email_verified: true,
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 3,
        full_name: "John Reviewer",
        email: "reviewer@im-ipals.gov.land",
        phone_number: "+256 701 884 203",
        password_hash: hashPassword("ReviewP@ss123"),
        role: "TECHNICAL_REVIEWER",
        is_active: true,
        is_email_verified: true,
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 4,
        full_name: "Elena Rodriguez",
        email: "applicant@im-ipals.gov.land",
        phone_number: "+256 701 884 204",
        password_hash: hashPassword("ApplicantP@ss123"),
        role: "APPLICANT",
        is_active: true,
        is_email_verified: false,
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ],
    logs: []
  };

  saveDb(defaultDb);
  return defaultDb;
}

function saveDb(db: DbSchema) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // In-memory persistent database access
  const database = loadDb();

  // Middleware to authenticate Bearer Access Token
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ message: "Access Token is missing." });

    const decoded = decodeToken(token);
    if (!decoded) {
      return res.status(401).json({ message: "Invalid cryptographic signature." });
    }
    if (decoded === "Expired") {
      return res.status(401).json({ message: "Access Token has expired.", code: "TOKEN_EXPIRED" });
    }

    if (decoded.type !== "access") {
      return res.status(401).json({ message: "Wrong token type supplied." });
    }

    const user = database.users.find((u) => u.id === decoded.user_id);
    if (!user) return res.status(401).json({ message: "Assigned user does not exist." });
    if (!user.is_active) return res.status(403).json({ message: "This user workspace is deactivated." });

    req.user = user;
    next();
  };

  // Role Protection builder
  const authorizeRoles = (roles: string[]) => {
    return (req: any, res: any, next: any) => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Access Denied. You do not have permission to view this page." });
      }
      next();
    };
  };

  // Helper to append a user action audit log
  const pushAuditLog = (userId: number, action: string, req: express.Request) => {
    const newLog: ActionLogSchema = {
      id: database.logs.length + 1,
      user_id: userId,
      action: action,
      ip_address: req.ip || "127.0.0.1",
      user_agent: req.headers["user-agent"] || "Agent-Browser",
      timestamp: new Date().toISOString()
    };
    database.logs.unshift(newLog);
    // limit local log history overhead
    if (database.logs.length > 200) {
      database.logs.pop();
    }
    saveDb(database);
  };

  // --- API ROUTING ENDPOINTS ---

  // 1. POST /api/auth/register
  app.post("/api/auth/register", (req, res) => {
    const { full_name, email, phone_number, password, confirm_password } = req.body;

    if (!full_name || !email || !password || !confirm_password) {
      return res.status(400).json({ message: "Please fill in all required fields." });
    }

    if (password !== confirm_password) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Invalid email address format." });
    }

    const { valid, message } = validatePassword(password);
    if (!valid) {
      return res.status(400).json({ message });
    }

    const existingUser = database.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email is already registered." });
    }

    const newUser: UserSchema = {
      id: database.users.length + 1,
      full_name,
      email: email.toLowerCase(),
      phone_number: phone_number || null,
      password_hash: hashPassword(password),
      role: "APPLICANT", // Default register role
      is_active: true,
      is_email_verified: false,
      last_login_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    database.users.push(newUser);
    saveDb(database);

    pushAuditLog(newUser.id, "registration_success", req);

    res.status(201).json({
      success: true,
      message: "Registration successful! You may now login.",
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        phone_number: newUser.phone_number,
        role: newUser.role,
        is_active: newUser.is_active,
        is_email_verified: newUser.is_email_verified
      }
    });
  });

  // 2. POST /api/auth/login
  app.post("/api/auth/login", (req, res) => {
    const { email, password, remember_me } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter both email and password." });
    }

    const user = database.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !verifyPassword(password, user.password_hash)) {
      if (user) {
        pushAuditLog(user.id, "login_failed", req);
      }
      return res.status(401).json({ message: "Invalid email or matching password." });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: "Your account has been deactivated. Please contact an IM-IPALS system administrator." });
    }

    // Access expiry (15m elapsed), Refresh expiry (7d elapsed)
    const accessExpiry = 15 * 60; // 15 mins
    const refreshExpiry = remember_me ? 7 * 24 * 60 * 60 : 2 * 60 * 60; // 7 days vs 2 hours

    const accessToken = signToken({ user_id: user.id, role: user.role, type: "access" }, accessExpiry);
    const refreshToken = signToken({ user_id: user.id, type: "refresh" }, refreshExpiry);

    user.last_login_at = new Date().toISOString();
    user.updated_at = new Date().toISOString();
    saveDb(database);

    pushAuditLog(user.id, "login_success", req);

    res.status(200).json({
      success: true,
      access_token: accessToken,
      refresh_token: refreshToken,
      role: user.role,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        role: user.role,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        last_login_at: user.last_login_at
      }
    });
  });

  // 3. POST /api/auth/logout
  app.post("/api/auth/logout", authenticateToken, (req: any, res) => {
    pushAuditLog(req.user.id, "logout", req);
    res.status(200).json({ success: true, message: "Logged out with clean state." });
  });

  // 4. POST /api/auth/refresh
  app.post("/api/auth/refresh", (req, res) => {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(401).json({ message: "Refresh token is missing." });
    }

    const decoded = decodeToken(refresh_token);
    if (!decoded) {
      return res.status(410).json({ message: "Refresh token invalidated or tampered." });
    }
    if (decoded === "Expired") {
      return res.status(401).json({ message: "Refresh token expired. Log in again.", code: "REFRESH_EXPIRED" });
    }

    if (decoded.type !== "refresh") {
      return res.status(401).json({ message: "Invalid key signature type." });
    }

    const user = database.users.find((u) => u.id === decoded.user_id);
    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: "User account remains deactivated." });
    }

    const accessToken = signToken({ user_id: user.id, role: user.role, type: "access" }, 15 * 60);
    const newRefreshToken = signToken({ user_id: user.id, type: "refresh" }, 7 * 24 * 3600);

    res.status(200).json({
      access_token: accessToken,
      refresh_token: newRefreshToken,
      role: user.role
    });
  });

  // 5. GET /api/auth/profile
  app.get("/api/auth/profile", authenticateToken, (req: any, res) => {
    const user = req.user;
    const userLogs = database.logs.filter((log) => log.user_id === user.id).slice(0, 15);
    
    res.status(200).json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        role: user.role,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        last_login_at: user.last_login_at,
        created_at: user.created_at,
        updated_at: user.updated_at
      },
      security_logs: userLogs
    });
  });

  // 6. PUT /api/auth/change-password
  app.put("/api/auth/change-password", authenticateToken, (req: any, res) => {
    const { current_password, new_password, confirm_new_password } = req.body;
    const user = req.user;

    if (!current_password || !new_password || !confirm_new_password) {
      return res.status(400).json({ message: "All password adjustment fields are required." });
    }

    if (!verifyPassword(current_password, user.password_hash)) {
      return res.status(400).json({ message: "The current password you entered is incorrect." });
    }

    if (new_password !== confirm_new_password) {
      return res.status(400).json({ message: "The new password fields do not match." });
    }

    const { valid, message } = validatePassword(new_password);
    if (!valid) {
      return res.status(400).json({ message });
    }

    user.password_hash = hashPassword(new_password);
    user.updated_at = new Date().toISOString();
    saveDb(database);

    pushAuditLog(user.id, "password_change", req);

    res.status(200).json({ success: true, message: "Password updated successfully!" });
  });

  // 7. PUT /api/auth/update-profile
  app.put("/api/auth/update-profile", authenticateToken, (req: any, res) => {
    const { full_name, phone_number } = req.body;
    const user = req.user;

    if (!full_name) {
      return res.status(400).json({ message: "Full Name is required." });
    }

    user.full_name = full_name;
    user.phone_number = phone_number || null;
    user.updated_at = new Date().toISOString();
    saveDb(database);

    pushAuditLog(user.id, "profile_update", req);

    res.status(200).json({
      success: true,
      message: "User profile details updated successfully!",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        role: user.role,
        is_active: user.is_active,
        is_email_verified: user.is_email_verified,
        last_login_at: user.last_login_at,
        created_at: user.created_at,
        updated_at: user.updated_at
      }
    });
  });

  // 8. POST /api/auth/trigger-email-verify
  app.post("/api/auth/trigger-email-verify", authenticateToken, (req: any, res) => {
    const user = req.user;
    user.is_email_verified = true;
    user.updated_at = new Date().toISOString();
    saveDb(database);

    pushAuditLog(user.id, "email_verified", req);

    res.status(200).json({
      success: true,
      message: `Verification code successfully validated for ${user.email}.`
    });
  });

  // 9. POST /api/auth/password-reset-request
  app.post("/api/auth/password-reset-request", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email address is required." });
    }

    const user = database.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      pushAuditLog(user.id, "password_reset_requested", req);
    }

    res.status(200).json({
      success: true,
      message: `A secure reset verification token has been simulated to ${email}.`
    });
  });

  // --- ADMIN PROTECTED DIRECTIVES ---

  // Admin View Users Collection
  app.get(
    "/api/auth/admin/users",
    authenticateToken,
    authorizeRoles(["ADMIN"]),
    (req: any, res) => {
      const sanitizedUsers = database.users.map((u) => ({
        id: u.id,
        full_name: u.full_name,
        email: u.email,
        phone_number: u.phone_number,
        role: u.role,
        is_active: u.is_active,
        is_email_verified: u.is_email_verified,
        last_login_at: u.last_login_at,
        created_at: u.created_at
      }));

      // Map global activity list with user details
      const detailedLogs = database.logs.map((log) => {
        const u = database.users.find((user) => user.id === log.user_id);
        return {
          ...log,
          email: u ? u.email : "Deleted User",
          full_name: u ? u.full_name : "Deleted User"
        };
      });

      res.status(200).json({
        users: sanitizedUsers,
        activity_logs: detailedLogs
      });
    }
  );

  // Admin Create Planners/Reviewers
  app.post(
    "/api/auth/admin/create-user",
    authenticateToken,
    authorizeRoles(["ADMIN"]),
    (req: any, res) => {
      const { full_name, email, phone_number, role, password } = req.body;

      if (!full_name || !email || !role) {
        return res.status(400).json({ message: "Full Name, Email, and designated System Role are required." });
      }

      if (!["ADMIN", "PLANNER", "TECHNICAL_REVIEWER", "APPLICANT"].includes(role)) {
        return res.status(400).json({ message: `Unsupported role option '${role}'.` });
      }

      const existingUser = database.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        return res.status(400).json({ message: "An account with this email already exists." });
      }

      const passToUse = password || "IPALSPlanner11!";
      const { valid, message } = validatePassword(passToUse);
      if (!valid) {
        return res.status(400).json({ message: `Password rule violation: ${message}` });
      }

      const newUser: UserSchema = {
        id: database.users.length + 1,
        full_name,
        email: email.toLowerCase(),
        phone_number: phone_number || null,
        password_hash: hashPassword(passToUse),
        role: role as any,
        is_active: true,
        is_email_verified: true, // Auto-verified since admin spawned it
        last_login_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      database.users.push(newUser);
      saveDb(database);

      pushAuditLog(req.user.id, `created_user_id_${newUser.id}`, req);

      res.status(201).json({
        success: true,
        message: `Successfully created new ${role} profile user.`,
        user: {
          id: newUser.id,
          full_name: newUser.full_name,
          email: newUser.email,
          role: newUser.role,
          is_active: newUser.is_active
        }
      });
    }
  );

  // Toggle User is_active trigger
  app.put(
    "/api/auth/admin/toggle-active/:userId",
    authenticateToken,
    authorizeRoles(["ADMIN"]),
    (req: any, res) => {
      const targetId = parseInt(req.params.userId, 10);
      if (req.user.id === targetId) {
        return res.status(400).json({ message: "Deactivating your own administrator account is prohibited." });
      }

      const target = database.users.find((u) => u.id === targetId);
      if (!target) {
        return res.status(404).json({ message: "User not found." });
      }

      target.is_active = !target.is_active;
      target.updated_at = new Date().toISOString();
      saveDb(database);

      const action = target.is_active ? "reactivated_by_admin" : "deactivated_by_admin";
      pushAuditLog(target.id, action, req);
      pushAuditLog(req.user.id, `admin_toggled_active_status_for_${target.id}`, req);

      res.status(200).json({
        success: true,
        message: `Successfully ${target.is_active ? 'activated' : 'deactivated'} user '${target.full_name}'.`
      });
    }
  );

  // Delete User completely
  app.delete(
    "/api/auth/admin/delete-user/:userId",
    authenticateToken,
    authorizeRoles(["ADMIN"]),
    (req: any, res) => {
      const targetId = parseInt(req.params.userId, 10);
      if (req.user.id === targetId) {
        return res.status(400).json({ message: "You cannot delete your own administrative workspace account." });
      }

      const index = database.users.findIndex((u) => u.id === targetId);
      if (index === -1) {
        return res.status(404).json({ message: "User not found." });
      }

      const deletedName = database.users[index].full_name;
      database.users.splice(index, 1);
      saveDb(database);

      pushAuditLog(req.user.id, `admin_deleted_user_id_${targetId}_(${deletedName})`, req);

      res.status(200).json({
        success: true,
        message: `User '${deletedName}' has been permanently removed from the system.`
      });
    }
  );

  // --- VITE DEV MIDDLEWARE BOOTSTRAP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server executing live on http://localhost:${PORT}`);
  });
}

startServer();
