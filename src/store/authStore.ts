import { create } from 'zustand';
import { auth, type AuthErrorCode, type AuthResult, type AuthSession, type SignUpInput } from '../services/auth';
import { WebKeyValueStorage } from '../services/persistence/key-value.storage';

const KEY = 'devtap.session';
const storage = new WebKeyValueStorage();

/** Solo se recuerda tipo y nombre visible; nunca contraseñas ni tokens. */
function loadSession(): AuthSession | null {
  try {
    const raw: unknown = JSON.parse(storage.read(KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const r = raw as Record<string, unknown>;
    const kind = r.kind === 'account' ? 'account' : r.kind === 'guest' ? 'guest' : null;
    const name = typeof r.displayName === 'string' ? r.displayName.slice(0, 32) : '';
    return kind ? { kind, displayName: name || 'Invitado' } : null;
  } catch {
    return null;
  }
}

interface AuthState {
  session: AuthSession | null;
  busy: boolean;
  error: AuthErrorCode | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (input: SignUpInput) => Promise<boolean>;
  guest: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const run = async (action: () => Promise<AuthResult>): Promise<boolean> => {
    set({ busy: true, error: null });
    const result = await action().catch((): AuthResult => ({ ok: false, error: 'network' }));
    if (result.ok) {
      storage.write(KEY, JSON.stringify(result.session));
      set({ session: result.session, busy: false });
      return true;
    }
    set({ busy: false, error: result.error });
    return false;
  };

  return {
    session: loadSession(),
    busy: false,
    error: null,
    signIn: (email, password) => run(() => auth.signIn(email, password)),
    signUp: (input) => run(() => auth.signUp(input)),
    guest: () => run(() => auth.continueAsGuest()),
    signOut: async () => {
      await auth.signOut();
      storage.write(KEY, 'null');
      set({ session: null });
    },
  };
});
