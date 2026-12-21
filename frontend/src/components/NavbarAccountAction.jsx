import { LogIn, LogOut, ShieldAlert, ShieldCheck, UserCircle2 } from "lucide-react";

function getUserInitials(fullName = "") {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function NavbarAccountAction({
  user,
  token,
  onOpenAuth,
  onOpenProfile,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onLogout,
}) {
  const isAuthenticated = Boolean(user && token);

  if (!isAuthenticated) {
    return (
      <div className="nav-account-actions">
        <button
          type="button"
          className="login-btn"
          onClick={() => onOpenAuth?.()}
          title="Officer Login or Sign Up"
        >
          <LogIn size={15} />
          <span>Login</span>
        </button>

        {onOpenAdminLogin && (
          <button
            type="button"
            className="nav-admin-pill"
            onClick={() => onOpenAdminLogin()}
            title="Separate Administrator Login"
            aria-label="Admin Portal Login"
          >
            <ShieldAlert size={14} />
            <span>Admin</span>
          </button>
        )}
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  const firstName = user.fullName?.trim().split(/\s+/)[0] || "Profile";
  const initials = getUserInitials(user.fullName);

  return (
    <div className="nav-account-actions">
      {isAdmin ? (
        <button
          type="button"
          className="login-btn nav-profile-btn nav-admin-active-btn"
          onClick={() =>
            onOpenAdminDashboard ? onOpenAdminDashboard() : onOpenProfile?.()
          }
          title={`Signed in as Admin (${user.fullName}) — Open Admin Dashboard`}
          aria-label="Open Admin Dashboard"
        >
          <span className="nav-profile-avatar" aria-hidden="true">
            {initials}
          </span>
          <ShieldCheck size={16} />
          <span>Admin Panel</span>
        </button>
      ) : (
        <button
          type="button"
          className="login-btn nav-profile-btn"
          onClick={() => onOpenProfile?.()}
          title={`Signed in as ${user.fullName} — Open Profile & Dashboard`}
          aria-label="Open User Profile Dashboard"
        >
          <span className="nav-profile-avatar" aria-hidden="true">
            {initials}
          </span>
          <UserCircle2 size={16} />
          <span>{firstName}</span>
        </button>
      )}

      {onLogout && (
        <button
          type="button"
          className="nav-logout-icon-btn"
          onClick={() => onLogout()}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={15} />
        </button>
      )}
    </div>
  );
}

export default NavbarAccountAction;
