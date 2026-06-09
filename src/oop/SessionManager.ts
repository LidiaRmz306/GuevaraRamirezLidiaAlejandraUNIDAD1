export class UserProfile {
  public id: number;
  public name: string;
  public email: string;
  public role: 'user' | 'admin';
  public avatarUrl: string;
  public registeredAt: string;

  constructor(id: number, name: string, email: string, role: 'user' | 'admin' = 'user', avatarUrl?: string) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role;
    this.avatarUrl = avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;
    this.registeredAt = new Date().toISOString();
  }
}

export class SessionManager {
  private static instance: SessionManager | null = null;
  private currentUser: UserProfile | null = null;
  private listeners: Array<(user: UserProfile | null) => void> = [];

  private constructor() {
    this.loadSessionFromStorage();
  }

  /**
   * Singleton pattern to access SessionManager
   */
  public static getInstance(): SessionManager {
    if (!this.instance) {
      this.instance = new SessionManager();
    }
    return this.instance;
  }

  /**
   * Listen to session changes
   */
  public subscribe(listener: (user: UserProfile | null) => void): () => void {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.currentUser);
    }
  }

  /**
   * Load active user from localStorage
   */
  private loadSessionFromStorage(): void {
    try {
      const stored = localStorage.getItem('petconnect_session');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.currentUser = new UserProfile(
          parsed.id,
          parsed.name,
          parsed.email,
          parsed.role,
          parsed.avatarUrl
        );
        this.currentUser.registeredAt = parsed.registeredAt;
      }
    } catch (e) {
      console.error('Error loading session:', e);
      localStorage.removeItem('petconnect_session');
    }
  }

  /**
   * Save active user session
   */
  public createSession(name: string, email: string, isAdmin: boolean = false): UserProfile {
    const user = new UserProfile(
      Math.floor(Math.random() * 10000),
      name,
      email,
      isAdmin ? 'admin' : 'user'
    );
    this.currentUser = user;
    localStorage.setItem('petconnect_session', JSON.stringify(user));
    this.notify();
    return user;
  }

  /**
   * Destroy active session
   */
  public destroySession(): void {
    this.currentUser = null;
    localStorage.removeItem('petconnect_session');
    this.notify();
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Check if the current user is administrator
   */
  public isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }
}
