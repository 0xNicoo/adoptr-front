import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loginAction } from './auth';
import { apiRequest } from '@/lib/api/api';
import { setAccessToken } from '@/lib/auth/session';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/api/api', () => ({ apiRequest: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ setAccessToken: vi.fn(), clearAccessToken: vi.fn() }));

const request = vi.mocked(apiRequest);
const setCookie = vi.mocked(setAccessToken);
const headers = { totalCount: null, contentType: 'application/json' };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('loginAction', () => {
  it.each([true, false])('devuelve solo hasProfile=%s y guarda el JWT en el servidor', async (hasProfile) => {
    request.mockResolvedValue({ data: { token: 'jwt-adoptr', hasProfile }, headers });

    await expect(loginAction({ idToken: 'id-token-google' })).resolves.toStrictEqual({ hasProfile });
    expect(request).toHaveBeenCalledExactlyOnceWith(
      '/auth/google', 'POST', { idToken: 'id-token-google' }, 'application/json', false,
    );
    expect(setCookie).toHaveBeenCalledExactlyOnceWith({ token: 'jwt-adoptr' });
  });

  it('no guarda una cookie si la credencial es rechazada', async () => {
    const rejected = new Error('Credencial inválida');
    request.mockRejectedValue(rejected);

    await expect(loginAction({ idToken: 'invalido' })).rejects.toBe(rejected);
    expect(setCookie).not.toHaveBeenCalled();
  });

  it('no guarda una cookie con la respuesta del contrato anterior', async () => {
    request.mockResolvedValue({ data: { token: 'jwt-adoptr', user: { profile: null } }, headers });

    await expect(loginAction({ idToken: 'id-token-google' })).rejects.toThrow('Respuesta de sesión inválida');
    expect(setCookie).not.toHaveBeenCalled();
  });
});
