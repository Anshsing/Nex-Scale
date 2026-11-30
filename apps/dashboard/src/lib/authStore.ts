// In-memory registered user cache for serverless runtime
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  organizationId: string;
  createdAt: number;
}

// Global scope persistent map across serverless invocations on the same worker
const globalUsers: Map<string, StoredUser> = (global as any).__SCALELAB_USERS || new Map();
(global as any).__SCALELAB_USERS = globalUsers;

export function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash)}_${str.length}`;
}

export function getUserByEmail(email: string): StoredUser | undefined {
  return globalUsers.get(email.toLowerCase().trim());
}

export function saveUser(user: StoredUser): void {
  globalUsers.set(user.email.toLowerCase().trim(), user);
}

export function getAllUsers(): StoredUser[] {
  return Array.from(globalUsers.values());
}
