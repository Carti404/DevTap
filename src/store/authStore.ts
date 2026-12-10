import { create } from 'zustand';
import { auth, type AuthErrorCode, type AuthResult, type AuthSession, type SignUpInput } from '../services/auth';
import { WebKeyValueStorage } from '../services/persistence/key-value.storage';
import { isProgressHydrated, saveAccountBackupProgress, saveCurrentAccountProgress, saveGuestProgress } from './progressSync';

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
    if (!kind) return null;
    return {
      kind,
      displayName: name || 'Invitado',
      userId: typeof r.userId === 'string' ? r.userId : undefined,
      email: typeof r.email === 'string' ? r.email : undefined,
    };
  } catch {
    return null;
  }
}

interface AuthState {
  session: AuthSession | null;
  /** Indica que la cookie real ya fue consultada al backend en este arranque. */
  restored: boolean;
  busy: boolean;
  error: AuthErrorCode | null;
  restore: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (input: SignUpInput) => Promise<boolean>;
  guest: () => Promise<boolean>;
  signOut: () => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  resetPasswordWithCode: (email: string, code: string, password: string) => Promise<boolean>;
  /** Confirma el correo; si la sesión es de esa cuenta, la marca como verificada. */
  verifyEmail: (email: string, code: string) => Promise<boolean>;
  resendVerification: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const remember = (session: AuthSession | null) => {
    const safe = session?.kind === 'account' ? { kind: session.kind, displayName: session.displayName } : session;
    storage.write(KEY, JSON.stringify(safe));
  };

  const run = async (action: () => Promise<AuthResult>): Promise<boolean> => {
    set({ busy: true, error: null });
    const result = await action().catch((): AuthResult => ({ ok: false, error: 'network' }));
    if (result.ok) {
      remember(result.session);
      set({ session: result.session, busy: false, restored: true });
      return true;
    }
    set({ busy: false, error: result.error });
    return false;
  };

  const runSimple = async (action: () => Promise<{ ok: true } | { ok: false; error: AuthErrorCode }>): Promise<boolean> => {
    set({ busy: true, error: null });
    const result = await action().catch(() => ({ ok: false as const, error: 'network' as const }));
    set({ busy: false, error: result.ok ? null : result.error });
    return result.ok;
  };

  return {
    session: loadSession(),
    restored: false,
    busy: false,
    error: null,
    restore: async () => {
      const cached = loadSession();
      const account = cached?.kind === 'guest' ? null : await auth.me();
      const session = account ?? (cached?.kind === 'guest' ? cached : null);
      remember(session);
      set({ session, restored: true });
    },
    signIn: (email, password) => run(() => auth.signIn(email, password)),
    signUp: (input) => run(() => auth.signUp(input)),
    guest: () => run(() => auth.continueAsGuest()),
    signOut: async () => {
      const current = get().session;
      if (current?.kind === 'account') {
        saveAccountBackupProgress(current);
        if (isProgressHydrated(current)) await saveCurrentAccountProgress(current);
      }
      if (current?.kind === 'guest') saveGuestProgress();
      const signedOut = await auth.signOut();
      if (!signedOut && current?.kind === 'account') return false;
      remember(null);
      set({ session: null, restored: true, error: null });
      return true;
    },
    requestPasswordReset: (email) => runSimple(() => auth.requestPasswordReset(email)),
    resetPassword: (token, password) => runSimple(() => auth.resetPassword(token, password)),
    resetPasswordWithCode: (email, code, password) => runSimple(() => auth.resetPasswordWithCode(email, code, password)),
    verifyEmail: async (email, code) => {
      set({ busy: true, error: null });
      const result = await auth.verifyEmail(email, code).catch((): AuthResult => ({ ok: false, error: 'network' }));
      if (!result.ok) {
        set({ busy: false, error: result.error });
        return false;
      }
      const current = get().session;
      const same = current?.kind === 'account' && current.userId === result.session.userId;
      set({ busy: false, session: same ? { ...current, emailVerified: true } : current });
      return true;
    },
    resendVerification: () => runSimple(() => auth.resendVerification()),
  };
});
