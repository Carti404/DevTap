import { Button } from '../../../components/ui/Button';
import { LineIcon } from '../../../components/ui/LineIcon';
import type { AuthSession } from '../../../services/auth';

interface ProfileCardProps {
  session: AuthSession | null;
  onVerify: () => void;
  onSignIn: () => void;
}

/** Tarjeta de perfil: inicial, nombre, correo y estado de verificación. */
export function ProfileCard({ session, onVerify, onSignIn }: ProfileCardProps) {
  if (!session) {
    return (
      <div className="profile-card">
        <span className="profile-avatar is-empty" aria-hidden="true"><LineIcon name="user" size={24} /></span>
        <div className="profile-text">
          <strong>Sin sesión</strong>
          <span>Guarda tu progreso en la nube</span>
        </div>
        <Button variant="secondary" onClick={onSignIn}>Entrar</Button>
      </div>
    );
  }
  const isGuest = session.kind === 'guest';
  const verified = session.emailVerified !== false;
  return (
    <div className="profile-card">
      <span className="profile-avatar" aria-hidden="true">{session.displayName.slice(0, 1).toUpperCase()}</span>
      <div className="profile-text">
        <span className="pixel-tag">{isGuest ? 'INVITADO' : 'JUGADOR 1'}</span>
        <strong>{session.displayName}</strong>
        <span>{isGuest ? 'Progreso guardado en este equipo' : session.email}</span>
      </div>
      {!isGuest && (verified ? (
        <span className="chip is-success"><LineIcon name="check" size={14} />Verificado</span>
      ) : (
        <button type="button" className="chip is-warning" onClick={onVerify}><LineIcon name="alert" size={14} />Verificar</button>
      ))}
    </div>
  );
}
