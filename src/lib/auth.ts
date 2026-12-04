// Optional accounts for the treasure game.
//
// The game is a static site (GitHub Pages) with no backend, so accounts live in
// this browser's localStorage. Passwords are never stored in plain text: each
// one is hashed with PBKDF2-SHA256 and a random per-user salt. This keeps casual
// snooping out, but it is NOT real server-side security — anyone with access to
// the browser can clear or edit the data, and accounts do not sync between
// devices.

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  bestScore: number | null;
}

export interface PublicUser {
  username: string;
  stats: UserStats;
}

interface StoredUser extends PublicUser {
  salt: string;
  passwordHash: string;
  createdAt: string;
}

const USERS_KEY = 'treasure-game:users';
const SESSION_KEY = 'treasure-game:session';
const PBKDF2_ITERATIONS = 100_000;

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const MIN_PASSWORD_LENGTH = 6;

/** Error whose message is safe to show to the player. */
export class AuthError extends Error {}

function loadUsers(): Record<string, StoredUser> {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, StoredUser>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Usernames are case-insensitive: "Alice" and "alice" are the same account.
const userKey = (username: string) => username.trim().toLowerCase();

const toPublic = ({ username, stats }: StoredUser): PublicUser => ({
  username,
  stats: { ...stats },
});

const toHex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string) =>
  new Uint8Array((hex.match(/../g) ?? []).map(h => parseInt(h, 16)));

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  // crypto.subtle only exists on https:// or localhost pages.
  if (!globalThis.crypto?.subtle) {
    throw new AuthError('Accounts need a secure (https) connection.');
  }
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return toHex(bits);
}

export function getCurrentUser(): PublicUser | null {
  const key = localStorage.getItem(SESSION_KEY);
  if (!key) return null;
  const user = loadUsers()[key];
  if (!user) {
    // Session points at an account that no longer exists.
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return toPublic(user);
}

export async function register(
  username: string,
  password: string,
): Promise<PublicUser> {
  const name = username.trim();
  if (!USERNAME_PATTERN.test(name)) {
    throw new AuthError('Username must be 3–20 letters, numbers or _.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  const key = userKey(name);
  if (loadUsers()[key]) {
    throw new AuthError('That username is already taken.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await hashPassword(password, salt);

  // Re-read after the async hash so a save from another tab isn't overwritten.
  const users = loadUsers();
  if (users[key]) {
    throw new AuthError('That username is already taken.');
  }
  const user: StoredUser = {
    username: name,
    salt: toHex(salt),
    passwordHash,
    createdAt: new Date().toISOString(),
    stats: { gamesPlayed: 0, wins: 0, bestScore: null },
  };
  users[key] = user;
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, key);
  return toPublic(user);
}

export async function login(
  username: string,
  password: string,
): Promise<PublicUser> {
  const key = userKey(username);
  const user = loadUsers()[key];
  // Same message for "no such user" and "wrong password".
  const invalid = new AuthError('Wrong username or password.');
  if (!user) throw invalid;

  const hash = await hashPassword(password, fromHex(user.salt));
  if (hash !== user.passwordHash) throw invalid;

  localStorage.setItem(SESSION_KEY, key);
  return toPublic(user);
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Adds one finished game to the player's stats.
 * A win is a final score above 0, matching the Win/Tie/Loss label.
 * Returns the updated user, or null if the account no longer exists.
 */
export function recordGame(username: string, finalScore: number): PublicUser | null {
  const users = loadUsers();
  const user = users[userKey(username)];
  if (!user) return null;

  const { gamesPlayed, wins, bestScore } = user.stats;
  user.stats = {
    gamesPlayed: gamesPlayed + 1,
    wins: wins + (finalScore > 0 ? 1 : 0),
    bestScore: bestScore === null ? finalScore : Math.max(bestScore, finalScore),
  };
  saveUsers(users);
  return toPublic(user);
}
