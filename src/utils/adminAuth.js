const ADMIN_AUTH_KEY = "cabbage_admin_auth";

const ADMIN_EMAIL =
  import.meta.env.VITE_ADMIN_EMAIL || "admin@ecabbage.com";
const ADMIN_PASSWORD =
  import.meta.env.VITE_ADMIN_PASSWORD || "admin123";

export const DEMO_ADMIN_CREDENTIALS = {
  email: ADMIN_EMAIL,
  password: ADMIN_PASSWORD,
};

export function getAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.authenticated ? parsed : null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  return Boolean(getAdminSession());
}

export function loginAdmin({ email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const expectedEmail = ADMIN_EMAIL.trim().toLowerCase();

  if (normalizedEmail !== expectedEmail || password !== ADMIN_PASSWORD) {
    return {
      ok: false,
      error: "Invalid admin email or password.",
    };
  }

  const session = {
    authenticated: true,
    email: ADMIN_EMAIL,
    role: "admin",
    loggedInAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(session));
  } catch {
    return {
      ok: false,
      error: "Unable to persist admin session.",
    };
  }

  return { ok: true, session };
}

export function logoutAdmin() {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
