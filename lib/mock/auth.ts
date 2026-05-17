// Mock Authentication — client-side email/password with tokens the server can verify

interface MockUser {
  uid: string;
  email: string;
  password: string;
}

const MOCK_USERS_KEY = "mock_users";

declare global {
  // eslint-disable-next-line no-var
  var __mockUsers: Map<string, MockUser> | undefined;
}

function getUsers(): Map<string, MockUser> {
  if (!globalThis.__mockUsers) {
    globalThis.__mockUsers = new Map();
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(MOCK_USERS_KEY);
      if (stored) {
        try {
          globalThis.__mockUsers = new Map(JSON.parse(stored));
        } catch {
          globalThis.__mockUsers = new Map();
        }
      }
    }
  }
  return globalThis.__mockUsers;
}

function saveUsers() {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    MOCK_USERS_KEY,
    JSON.stringify(Array.from(getUsers().entries()))
  );
}

export const auth = { currentUser: null };

export async function createUserWithEmailAndPassword(
  _auth: unknown,
  email: string,
  password: string
) {
  const uid = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  getUsers().set(uid, { uid, email, password });
  saveUsers();
  return { user: { uid, email } };
}

export async function signInWithEmailAndPassword(
  _auth: unknown,
  email: string,
  password: string
) {
  let found: MockUser | null = null;
  for (const user of getUsers().values()) {
    if (user.email === email && user.password === password) {
      found = user;
      break;
    }
  }
  if (!found) throw new Error("Invalid email or password");

  return {
    user: {
      uid: found.uid,
      email: found.email,
      getIdToken: async () => `token_${found!.uid}_${Date.now()}`,
    },
  };
}

export function getAuth() {
  return auth;
}
export function getApps() {
  return [];
}
export function initializeApp() {
  return {};
}
export function getApp() {
  return {};
}
