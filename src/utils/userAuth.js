import { DEMO_ADMIN_CREDENTIALS } from "./adminAuth";

const USERS_STORAGE_KEY = "cabbage_users";
const CURRENT_USER_KEY = "cabbage_current_user";
export const USER_AUTH_EVENT = "cabbage:user-auth-updated";

function notifyUserAuthChange() {
  window.dispatchEvent(new Event(USER_AUTH_EVENT));
}

function getUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export function getRegisteredUsers() {
  return getUsers().map(sanitizeUser);
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerUser({
  email,
  password,
  firstName,
  lastName,
  phone,
}) {
  const trimmedEmail = String(email || "").trim();
  const normalizedEmail = trimmedEmail.toLowerCase();
  const trimmedFirst = String(firstName || "").trim();
  const trimmedLast = String(lastName || "").trim();
  const trimmedPhone = String(phone || "").trim();

  if (!trimmedEmail || !password || !trimmedFirst || !trimmedLast || !trimmedPhone) {
    return { ok: false, error: "Please fill in all required fields." };
  }

  const hasValidPassword =
    /@/.test(password) && /[a-zA-Z]/.test(password) && /\d/.test(password);
  if (!hasValidPassword) {
    return {
      ok: false,
      error: "Password must contain @, a letter, and a number.",
    };
  }

  if (normalizedEmail === DEMO_ADMIN_CREDENTIALS.email.trim().toLowerCase()) {
    return { ok: false, error: "This email is reserved." };
  }

  const users = getUsers();
  if (users.some((u) => (u.email || "").toLowerCase() === normalizedEmail)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    email: trimmedEmail,
    password,
    firstName: trimmedFirst,
    lastName: trimmedLast,
    phone: trimmedPhone,
    address: "",
    addresses: [],
    createdAt: new Date().toISOString(),
  };

  try {
    saveUsers([...users, newUser]);
    const safeUser = sanitizeUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    notifyUserAuthChange();
    return { ok: true, user: safeUser };
  } catch {
    return { ok: false, error: "Unable to save account." };
  }
}

export function loginUser({ email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const users = getUsers();
  const matched = users.find(
    (u) =>
      (u.email || "").toLowerCase() === normalizedEmail &&
      u.password === password,
  );

  if (!matched) {
    return { ok: false, error: "Invalid email or password." };
  }

  const safeUser = sanitizeUser(matched);
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
    notifyUserAuthChange();
    return { ok: true, user: safeUser };
  } catch {
    return { ok: false, error: "Unable to sign in." };
  }
}

export function updateUserProfile({
  firstName,
  lastName,
  email,
  phone,
  address,
}) {
  const current = getCurrentUser();
  if (!current) {
    return { ok: false, error: "Please log in first." };
  }

  const trimmedEmail = String(email || "").trim();
  const normalizedEmail = trimmedEmail.toLowerCase();
  const trimmedFirst = String(firstName || "").trim();
  const trimmedLast = String(lastName || "").trim();
  const trimmedPhone = String(phone || "").trim();
  const trimmedAddress = String(address || "").trim();

  if (!trimmedEmail || !trimmedFirst || !trimmedLast || !trimmedPhone) {
    return {
      ok: false,
      error: "First name, last name, email, and phone are required.",
    };
  }

  if (normalizedEmail === DEMO_ADMIN_CREDENTIALS.email.trim().toLowerCase()) {
    return { ok: false, error: "This email is reserved." };
  }

  const users = getUsers();
  const emailTaken = users.some(
    (u) =>
      u.id !== current.id &&
      (u.email || "").toLowerCase() === normalizedEmail,
  );
  if (emailTaken) {
    return { ok: false, error: "Another account already uses this email." };
  }

  let updatedSafeUser = null;
  const updatedUsers = users.map((u) => {
    if (u.id !== current.id) return u;
    const nextUser = {
      ...u,
      firstName: trimmedFirst,
      lastName: trimmedLast,
      email: trimmedEmail,
      phone: trimmedPhone,
      address: trimmedAddress,
      updatedAt: new Date().toISOString(),
    };
    updatedSafeUser = sanitizeUser(nextUser);
    return nextUser;
  });

  if (!updatedSafeUser) {
    return { ok: false, error: "User record not found." };
  }

  try {
    saveUsers(updatedUsers);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSafeUser));
    notifyUserAuthChange();
    return { ok: true, user: updatedSafeUser };
  } catch {
    return { ok: false, error: "Unable to update profile." };
  }
}

export function saveUserAddresses(addresses) {
  const current = getCurrentUser();
  if (!current) {
    return { ok: false, error: "Please log in first." };
  }

  const normalized = Array.isArray(addresses) ? addresses : [];
  const defaultAddr =
    normalized.find((item) => item.isDefault) || normalized[0] || null;
  const summary = defaultAddr
    ? [defaultAddr.street, defaultAddr.city, defaultAddr.postalCode]
        .filter(Boolean)
        .join(", ")
    : "";

  const users = getUsers();
  let updatedSafeUser = null;
  const updatedUsers = users.map((u) => {
    if (u.id !== current.id) return u;
    const nextUser = {
      ...u,
      addresses: normalized,
      address: summary,
      updatedAt: new Date().toISOString(),
    };
    updatedSafeUser = sanitizeUser(nextUser);
    return nextUser;
  });

  if (!updatedSafeUser) {
    return { ok: false, error: "User record not found." };
  }

  try {
    saveUsers(updatedUsers);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSafeUser));
    notifyUserAuthChange();
    return { ok: true, user: updatedSafeUser };
  } catch {
    return { ok: false, error: "Unable to save addresses." };
  }
}

export function changeUserPassword({ currentPassword, newPassword }) {
  const current = getCurrentUser();
  if (!current) {
    return { ok: false, error: "Please log in first." };
  }

  const users = getUsers();
  const targetUser = users.find((u) => u.id === current.id);
  if (!targetUser) {
    return { ok: false, error: "User record not found." };
  }

  if (targetUser.password !== currentPassword) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const hasValidPassword =
    /@/.test(newPassword) && /[a-zA-Z]/.test(newPassword) && /\d/.test(newPassword);
  if (!hasValidPassword) {
    return {
      ok: false,
      error: "New password must contain @, a letter, and a number.",
    };
  }

  const updatedUsers = users.map((u) =>
    u.id === current.id
      ? { ...u, password: newPassword, updatedAt: new Date().toISOString() }
      : u,
  );

  try {
    saveUsers(updatedUsers);
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to update password." };
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
    notifyUserAuthChange();
  } catch {
    // Ignore storage removal errors
  }
}
