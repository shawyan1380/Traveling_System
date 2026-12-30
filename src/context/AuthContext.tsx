import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, UserRole } from '../types';
import { readStorage, writeStorage, removeStorage } from '../services/storage';
import { hashPassword, verifyPassword, generateId } from '../services/authService';

interface AuthResult {
  ok: boolean;
  errorKey?: 'invalidCredentials' | 'emailExists' | 'passwordTooShort';
}

interface AuthContextValue {
  user: User | null;
  users: User[];
  isReady: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'phone' | 'bio'>>) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
}

const USERS_KEY = 'safarnegar_users';
const SESSION_KEY = 'safarnegar_session_uid';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function seedDefaultUsers(): Promise<User[]> {
  const userHash = await hashPassword('user123');
  const adminHash = await hashPassword('admin123');
  return [
    {
      id: 'usr_demo',
      name: 'سارا رضایی',
      email: 'user@safarnegar.ir',
      passwordHash: userHash,
      role: 'user',
      phone: '09123456789',
      bio: 'عاشق سفرهای فرهنگی، طبیعت‌گردی و عکاسی در سفر.',
      createdAt: '2026-10-15T10:00:00.000Z',
    },
    {
      id: 'usr_admin',
      name: 'علی محمدی',
      email: 'admin@safarnegar.ir',
      passwordHash: adminHash,
      role: 'admin',
      phone: '09121112233',
      bio: 'مدیر پلتفرم برنامه‌ریز سفر سفرنگار.',
      createdAt: '2026-09-01T08:00:00.000Z',
    },
  ];
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let storedUsers = readStorage<User[]>(USERS_KEY, []);
      if (storedUsers.length === 0) {
        storedUsers = await seedDefaultUsers();
        writeStorage(USERS_KEY, storedUsers);
      }
      const sessionId = readStorage<string | null>(SESSION_KEY, null);
      const current = sessionId ? storedUsers.find((u) => u.id === sessionId) ?? null : null;
      if (active) {
        setUsers(storedUsers);
        setUser(current);
        setIsReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistUsers = useCallback((next: User[]) => {
    setUsers(next);
    writeStorage(USERS_KEY, next);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) return { ok: false, errorKey: 'invalidCredentials' };
      const valid = await verifyPassword(password, found.passwordHash);
      if (!valid) return { ok: false, errorKey: 'invalidCredentials' };
      setUser(found);
      writeStorage(SESSION_KEY, found.id);
      return { ok: true };
    },
    [users]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      if (password.length < 6) return { ok: false, errorKey: 'passwordTooShort' };
      const normalized = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, errorKey: 'emailExists' };
      }
      const passwordHash = await hashPassword(password);
      const newUser: User = {
        id: generateId('usr'),
        name: name.trim(),
        email: normalized,
        passwordHash,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      const next = [...users, newUser];
      persistUsers(next);
      setUser(newUser);
      writeStorage(SESSION_KEY, newUser.id);
      return { ok: true };
    },
    [users, persistUsers]
  );

  const logout = useCallback(() => {
    setUser(null);
    removeStorage(SESSION_KEY);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, 'name' | 'phone' | 'bio'>>) => {
      if (!user) return;
      const updated: User = { ...user, ...patch };
      const next = users.map((u) => (u.id === user.id ? updated : u));
      persistUsers(next);
      setUser(updated);
    },
    [user, users, persistUsers]
  );

  const updateUserRole = useCallback(
    (userId: string, role: UserRole) => {
      const next = users.map((u) => (u.id === userId ? { ...u, role } : u));
      persistUsers(next);
      if (user?.id === userId) {
        setUser({ ...user, role });
      }
    },
    [users, user, persistUsers]
  );

  return (
    <AuthContext.Provider
      value={{ user, users, isReady, login, register, logout, updateProfile, updateUserRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
