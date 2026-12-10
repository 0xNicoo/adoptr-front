import 'server-only';
import { apiRequest } from '../api';
import type { GoogleLoginInput, LoginSession } from '../models/auth/auth';

export async function loginWithGoogle({ idToken }: GoogleLoginInput): Promise<LoginSession> {
  const { data } = await apiRequest<LoginSession>('/auth/google', 'POST', { idToken }, 'application/json', false);
  if (!data || typeof data.token !== 'string' || !data.token || typeof data.hasProfile !== 'boolean') {
    throw new Error('Respuesta de sesión inválida');
  }
  return data;
}
