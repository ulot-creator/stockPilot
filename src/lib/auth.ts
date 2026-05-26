import { dbService, Profile } from './db';

const DEMO_USERS: Profile[] = [
  {
    id: 'usr-1',
    full_name: 'Michael Adeyemi',
    role: 'admin',
    status: 'active',
    created_at: new Date('2026-01-01T12:00:00Z').toISOString()
  },
  {
    id: 'usr-2',
    full_name: 'Sarah Okafor',
    role: 'storekeeper',
    status: 'active',
    created_at: new Date('2026-03-15T14:22:00Z').toISOString()
  },
  {
    id: 'usr-3',
    full_name: 'Marcus Vance',
    role: 'manager',
    status: 'active',
    created_at: new Date('2026-02-20T11:15:00Z').toISOString()
  }
];

export const authService = {
  getDemoUsers(): Profile[] {
    return DEMO_USERS;
  },

  getCurrentUser(): Profile | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('stockpilot_current_user');
    if (!raw) {
      // Default to Michael the Admin for a premium first experience
      const defaultUser = DEMO_USERS[0];
      localStorage.setItem('stockpilot_current_user', JSON.stringify(defaultUser));
      return defaultUser;
    }
    return JSON.parse(raw);
  },

  setCurrentUser(user: Profile): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('stockpilot_current_user', JSON.stringify(user));
    // Trigger storage event for live reloading across components if needed
    window.dispatchEvent(new Event('storage'));
  },

  logout(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('stockpilot_current_user');
  },

  isAuthorized(role: 'admin' | 'manager' | 'storekeeper', allowedRoles: ('admin' | 'manager' | 'storekeeper')[]): boolean {
    return allowedRoles.includes(role);
  }
};
