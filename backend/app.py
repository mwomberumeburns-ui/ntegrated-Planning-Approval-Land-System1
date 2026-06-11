import os
import datetime
import re
import jwt
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

from models import db, User, LoginActivityLog, RoleEnum

app = Flask(__name__)
CORS(app)

# Database Configuration
# Supports MySQL if configured in environments, falls back to local SQLite for easy instant usage
MYSQL_USER = os.getenv("DB_USER", "root")
MYSQL_PASSWORD = os.getenv("DB_PASSWORD", "password")
MYSQL_HOST = os.getenv("DB_HOST", "localhost")
MYSQL_DB = os.getenv("DB_NAME", "ipals_db")

MYSQL_URI = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DB}"
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", MYSQL_URI if os.getenv("USE_MYSQL") else "sqlite:///ipals.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "super-secret-ipals-encryption-token-2026")
app.config["JWT_EXP_MINUTES"] = 15
app.config["JWT_REFRESH_EXP_DAYS"] = 7

# Initialize db
db.init_app(app)

with app.app_context():
    db.create_all()
    # Create default Admin if none exists
    admin_user = User.query.filter_by(role=RoleEnum.ADMIN).first()
    if not admin_user:
        admin = User(
            full_name="System Administration Core",
            email="burnsmwomberume1@gmail.com",
            phone_number="+263 713077178",
            password_hash=generate_password_hash("Mwomberume.12"), # Meets secure metrics
            role=RoleEnum.ADMIN,
            is_active=True,
            is_email_verified=True
        )
        db.session.add(admin)
        db.session.commit()

# --- Helper Utilities ---

def validate_password_strength(password):
    """
    Requirements:
    - Minimum 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long."
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter."
    if not re.search(r"[a-z]", password):
        return False, "Password must contain at least one lowercase letter."
    if not re.search(r"\d", password):
        return False, "Password must contain at least one number."
    return True, "Password meets requirement."

def generate_tokens(user_id, role):
    payload_access = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(minutes=app.config["JWT_EXP_MINUTES"]),
        "type": "access"
    }
    payload_refresh = {
        "user_id": user_id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=app.config["JWT_REFRESH_EXP_DAYS"]),
        "type": "refresh"
    }
    
    access_token = jwt.encode(payload_access, app.config["SECRET_KEY"], algorithm="HS256")
    refresh_token = jwt.encode(payload_refresh, app.config["SECRET_KEY"], algorithm="HS256")
    return access_token, refresh_token

def decode_token(token):
    try:
        payload = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        return "Expired"
    except jwt.InvalidTokenError:
        return "Invalid"

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({"message": "Token is missing"}), 401
        
        data = decode_token(token)
        if data == "Expired":
            return jsonify({"message": "Token has expired", "code": "TOKEN_EXPIRED"}), 401
        if data == "Invalid" or data.get("type") != "access":
            return jsonify({"message": "Token is invalid"}), 401
        
        current_user = User.query.get(data["user_id"])
        if not current_user:
            return jsonify({"message": "User not found"}), 401
        if not current_user.is_active:
            return jsonify({"message": "Your account is deactivated. Contact Admin."}), 403
            
        return f(current_user, *args, **kwargs)
    return decorated

def roles_allowed(allowed_roles):
    def decorator(f):
        @wraps(f)
        def decorated(current_user, *args, **kwargs):
            user_role = current_user.role.value if isinstance(current_user.role, RoleEnum) else current_user.role
            if user_role not in allowed_roles:
                return jsonify({"message": "Access Denied. You do not have permission to view this page."}), 403
            return f(current_user, *args, **kwargs)
        return decorated
    return decorator

# --- API ROUTES ---

# 1. POST /api/auth/register
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    full_name = data.get("full_name")
    email = data.get("email")
    phone_number = data.get("phone_number")
    password = data.get("password")
    confirm_password = data.get("confirm_password")

    if not all([full_name, email, password, confirm_password]):
        return jsonify({"message": "Please fill in all required fields."}), 400

    if password != confirm_password:
        return jsonify({"message": "Passwords do not match."}), 400

    # Clean check email format
    if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
        return jsonify({"message": "Invalid email address format."}), 400

    # Secure Password validation
    valid, err_msg = validate_password_strength(password)
    if not valid:
        return jsonify({"message": err_msg}), 400

    # Check database existence
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "An account with this email is already registered."}), 400

    # Default role sets to APPLICANT
    try:
        new_user = User(
            full_name=full_name,
            email=email,
            phone_number=phone_number,
            password_hash=generate_password_hash(password),
            role=RoleEnum.APPLICANT,
            is_active=True,
            is_email_verified=False
        )
        db.session.add(new_user)
        db.session.commit()

        # Log Registration success
        log = LoginActivityLog(
            user_id=new_user.id,
            action="registration_success",
            ip_address=request.remote_addr,
            user_agent=request.user_agent.string
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Registration successful! You may now login.",
            "user": new_user.to_dict()
        }), 210
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Server transaction failed: {str(e)}"}), 500

# 2. POST /api/auth/login
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    remember_me = bool(data.get("remember_me", False))

    if not email or not password:
        return jsonify({"message": "Please enter both email and password."}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password_hash, password):
        # Register a failed login audit record if user exists
        if user:
            log = LoginActivityLog(
                user_id=user.id,
                action="login_failed",
                ip_address=request.remote_addr,
                user_agent=request.user_agent.string
            )
            db.session.add(log)
            db.session.commit()
        return jsonify({"message": "Invalid email or matching password."}), 401

    if not user.is_active:
        return jsonify({"message": "Your account has been deactivated. Please contact an IM-IPALS system administrator."}), 403

    # Update Last Login audit timestamp
    user.last_login_at = datetime.datetime.utcnow()
    
    # Track action
    log = LoginActivityLog(
        user_id=user.id,
        action="login_success",
        ip_address=request.remote_addr,
        user_agent=request.user_agent.string
    )
    db.session.add(log)
    db.session.commit()

    # Issue Tokens
    role_str = user.role.value if isinstance(user.role, RoleEnum) else user.role
    access_token, refresh_token = generate_tokens(user.id, role_str)

    # Adjust refresh token expiry if remember_me is unchecked
    if not remember_me:
        # Standard session life
        pass

    return jsonify({
        "success": True,
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": user.to_dict(),
        "role": role_str
    }), 200

# 3. POST /api/auth/logout
@app.route("/api/auth/logout", methods=["POST"])
@token_required
def logout(current_user):
    log = LoginActivityLog(
        user_id=current_user.id,
        action="logout",
        ip_address=request.remote_addr,
        user_agent=request.user_agent.string
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"success": True, "message": "Successfully logged out of active session."}), 200

# 4. POST /api/auth/refresh
@app.route("/api/auth/refresh", methods=["POST"])
def refresh():
    data = request.get_json() or {}
    refresh_token = data.get("refresh_token")
    if not refresh_token:
        return jsonify({"message": "Refresh token is missing"}), 401

    payload = decode_token(refresh_token)
    if payload == "Expired":
        return jsonify({"message": "Refresh token has expired. Please log in again.", "code": "REFRESH_EXPIRED"}), 401
    if payload == "Invalid" or payload.get("type") != "refresh":
        return jsonify({"message": "Invalid refresh token."}), 401

    user_id = payload.get("user_id")
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User associated with this token not found."}), 401
    if not user.is_active:
        return jsonify({"message": "This user account is deactivated."}), 403

    role_str = user.role.value if isinstance(user.role, RoleEnum) else user.role
    new_access_token, new_refresh_token = generate_tokens(user.id, role_str)

    return jsonify({
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "role": role_str
    }), 200

# 5. GET /api/auth/profile
@app.route("/api/auth/profile", methods=["GET"])
@token_required
def profile(current_user):
    # Fetch recent logs for user profile security history view
    recent_logs = LoginActivityLog.query.filter_by(user_id=current_user.id).order_by(LoginActivityLog.timestamp.desc()).limit(10).all()
    
    return jsonify({
        "user": current_user.to_dict(),
        "security_logs": [log.to_dict() for log in recent_logs]
    }), 200

# 6. PUT /api/auth/change-password
@app.route("/api/auth/change-password", methods=["PUT"])
@token_required
def change_password(current_user):
    data = request.get_json() or {}
    current_password = data.get("current_password")
    new_password = data.get("new_password")
    confirm_new_password = data.get("confirm_new_password")

    if not current_password or not new_password or not confirm_new_password:
        return jsonify({"message": "All password adjustment fields are required."}), 400

    if not check_password_hash(current_user.password_hash, current_password):
        return jsonify({"message": "The current password you entered is incorrect."}), 400

    if new_password != confirm_new_password:
        return jsonify({"message": "The new password fields do not match."}), 400

    # Validate secure metrics
    valid, err_msg = validate_password_strength(new_password)
    if not valid:
        return jsonify({"message": err_msg}), 400

    try:
        current_user.password_hash = generate_password_hash(new_password)
        
        # Log action
        log = LoginActivityLog(
            user_id=current_user.id,
            action="password_change",
            ip_address=request.remote_addr,
            user_agent=request.user_agent.string
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({"success": True, "message": "Password updated successfully!"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Failed password transaction: {str(e)}"}), 500

# 7. PUT /api/auth/update-profile
@app.route("/api/auth/update-profile", methods=["PUT"])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}
    full_name = data.get("full_name")
    phone_number = data.get("phone_number")

    if not full_name:
        return jsonify({"message": "Full Name is required."}), 400

    try:
        current_user.full_name = full_name
        current_user.phone_number = phone_number
        db.session.commit()

        # Log change
        log = LoginActivityLog(
            user_id=current_user.id,
            action="profile_update",
            ip_address=request.remote_addr,
            user_agent=request.user_agent.string
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "User profile details updated successfully!",
            "user": current_user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Profile update failed: {str(e)}"}), 500

# --- ADDITIONAL EXTENDED CAPABILITY ENDPOINTS FOR AUTH ADMIN & VERIFICATIONS ---

# GET /api/auth/admin/users - Admin manage user collection
@app.route("/api/auth/admin/users", methods=["GET"])
@token_required
@roles_allowed(["ADMIN"])
def admin_get_users(current_user):
    users = User.query.order_by(User.created_at.desc()).all()
    logs = LoginActivityLog.query.order_by(LoginActivityLog.timestamp.desc()).limit(100).all()
    return jsonify({
        "users": [u.to_dict() for u in users],
        "activity_logs": [log.to_dict() for log in logs]
    }), 200

# POST /api/auth/admin/create-user - Admin create planner or reviewer directly
@app.route("/api/auth/admin/create-user", methods=["POST"])
@token_required
@roles_allowed(["ADMIN"])
def admin_create_user(current_user):
    data = request.get_json() or {}
    full_name = data.get("full_name")
    email = data.get("email")
    phone_number = data.get("phone_number")
    role_str = data.get("role")
    password = data.get("password", "IPALSPlanner11!") # Default secure fallback password

    if not all([full_name, email, role_str]):
        return jsonify({"message": "Full Name, Email, and designated System Role are required."}), 400

    if role_str not in ["ADMIN", "PLANNER", "TECHNICAL_REVIEWER", "APPLICANT"]:
        return jsonify({"message": f"Unsupported role option '{role_str}'."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "An account with this email already exists."}), 400

    try:
        user_role = RoleEnum[role_str]
        new_u = User(
            full_name=full_name,
            email=email,
            phone_number=phone_number,
            password_hash=generate_password_hash(password),
            role=user_role,
            is_active=True,
            is_email_verified=True # Auto-verified if created by admin
        )
        db.session.add(new_u)
        db.session.commit()

        # Log system user creation
        log = LoginActivityLog(
            user_id=new_u.id,
            action=f"created_by_admin",
            ip_address=request.remote_addr,
            user_agent=request.user_agent.string
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({
            "success": True, 
            "message": f"Successfully created new {role_str} profile profile.",
            "user": new_u.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"User creation error: {str(e)}"}), 500

# PUT /api/auth/admin/toggle-active/<id> - Toggle user activation/deactivation
@app.route("/api/auth/admin/toggle-active/<int:user_id>", methods=["PUT"])
@token_required
@roles_allowed(["ADMIN"])
def toggle_user_active(current_user, user_id):
    if current_user.id == user_id:
        return jsonify({"message": "Deactivating your own administrator account is prohibited."}), 400

    target_user = User.query.get(user_id)
    if not target_user:
        return jsonify({"message": "User not found."}), 404

    try:
        target_user.is_active = not target_user.is_active
        db.session.commit()

        # Log action
        act = "deactivated_by_admin" if not target_user.is_active else "reactivated_by_admin"
        log = LoginActivityLog(
            user_id=target_user.id,
            action=act,
            ip_address=request.remote_addr,
            user_agent=request.user_agent.string
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({
            "success": True,
            "message": f"Successfully {'activated' if target_user.is_active else 'deactivated'} User {target_user.full_name}.",
            "user": target_user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Toggle state update failed: {str(e)}"}), 500

# DELETE /api/auth/admin/delete-user/<id> - Remove user completely
@app.route("/api/auth/admin/delete-user/<int:user_id>", methods=["DELETE"])
@token_required
@roles_allowed(["ADMIN"])
def delete_user(current_user, user_id):
    if current_user.id == user_id:
        return jsonify({"message": "You cannot delete your own administrative workspace account."}), 400

    target_user = User.query.get(user_id)
    if not target_user:
        return jsonify({"message": "User not found."}), 404

    try:
        name = target_user.full_name
        db.session.delete(target_user)
        db.session.commit()
        return jsonify({"success": True, "message": f"User '{name}' has been deleted from IM-IPALS database."}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Deletion failed: {str(e)}"}), 500

# POST /api/auth/trigger-email-verify - Triggers mock validation code to user email
@app.route("/api/auth/trigger-email-verify", methods=["POST"])
@token_required
def trigger_email_verify(current_user):
    # Simulated email verification trigger. 
    # In a real environment, user gets an email with token. Here, we can instantly trigger verification for simple ease.
    try:
        current_user.is_email_verified = True
        db.session.commit()
        return jsonify({"success": True, "message": f"Verification code sent and successfully validated for {current_user.email}."}), 200
    except Exception as e:
        return jsonify({"message": f"Email trigger transaction failed: {str(e)}"}), 500

# POST /api/auth/password-reset - Request password reset link (mock)
@app.route("/api/auth/password-reset-request", methods=["POST"])
def password_reset_request():
    data = request.get_json() or {}
    email = data.get("email")
    if not email:
        return jsonify({"message": "Email address is required."}), 400
    
    user = User.query.filter_by(email=email).first()
    if not user:
        # Avoid user enumerations by lying gently
        return jsonify({"success": True, "message": "If that email matches an account in our system, we have sent instructions to reset your password."}), 200
    
    # Otherwise audit reset trigger
    log = LoginActivityLog(
        user_id=user.id,
        action="password_reset_requested",
        ip_address=request.remote_addr,
        user_agent=request.user_agent.string
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify({
        "success": True,
        "message": f"A secure reset verification token has been simulated to {email}. Use your dashboard or security profiles to confirm update."
    }), 200


if __name__ == "__main__":
    # Running on 3001 if testing separately, but standard 3000 serves all ingress on proxy
    app.run(host="0.0.0.0", port=3001, debug=True)
