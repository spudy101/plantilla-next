import { Alert } from '@/components/ui/alert';
import { isMocked } from '@/lib/data-source';
import { MOCK_CREDENTIALS } from '../auth.mock';

/**
 * Credenciales de prueba, visibles SOLO cuando la autenticación está mockeada.
 * Con DATA_SOURCE=http no renderiza nada.
 */
export function MockCredentialsHint() {
  if (!isMocked('auth') || MOCK_CREDENTIALS.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <Alert tone="info">
        <p className="font-medium">Sesión simulada (DATA_SOURCE=mock)</p>
        <ul className="mt-1 space-y-0.5">
          {MOCK_CREDENTIALS.map(({ email, password, role }) => (
            <li key={email}>
              <code>{email}</code> · <code>{password}</code> ({role})
            </li>
          ))}
        </ul>
      </Alert>
    </div>
  );
}
