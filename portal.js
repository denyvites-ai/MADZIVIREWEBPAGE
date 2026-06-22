// Madzivire Range High School — Portal shared helpers
// Used by portal-login.html, student-dashboard.html, teacher-dashboard.html

// Redirects to login if there's no active session. Returns the session
// (with .user) if one exists, so the calling page can use it.
async function requireSession() {
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    window.location.href = "portal-login.html";
    return null;
  }
  return data.session;
}

// Fetches the profiles row (full_name, role, class_id) for a user id.
async function getProfile(userId) {
  const { data, error } = await sb
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Could not load profile:", error.message);
    return null;
  }
  return data;
}

// Guards a dashboard page to a specific role. If the logged-in user's
// role doesn't match, sends them to the dashboard that does match
// (rather than just an error) since that's almost always what they meant.
async function requireRole(expectedRole) {
  return requireAnyRole([expectedRole]);
}

// Like requireRole, but allows any role in the given list (e.g. a page
// that both teachers and admins should be able to reach).
async function requireAnyRole(allowedRoles) {
  const session = await requireSession();
  if (!session) return null;

  const profile = await getProfile(session.user.id);
  if (!profile) {
    alert("No profile is set up for this account yet. Please contact the school office.");
    await sb.auth.signOut();
    window.location.href = "portal-login.html";
    return null;
  }

  if (!allowedRoles.includes(profile.role)) {
    window.location.href =
      profile.role === "student" ? "student-dashboard.html" : "teacher-dashboard.html";
    return null;
  }

  return { session, profile };
}

async function logout() {
  await sb.auth.signOut();
  window.location.href = "portal-login.html";
}

function setupLogoutButton() {
  const btn = document.getElementById("logout-btn");
  if (btn) btn.addEventListener("click", logout);
}

document.addEventListener("DOMContentLoaded", setupLogoutButton);
