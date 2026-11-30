import { describe, expect, it } from 'vitest';
import { validateLogin, validateSignUp } from './validation';

describe('validación de auth', () => {
  it('acepta credenciales con forma válida', () => {
    expect(validateLogin('dev@devtap.app', '12345678')).toEqual({});
  });

  it('rechaza correo y contraseña cortos', () => {
    const e = validateLogin('nope', '123');
    expect(e.email).toBeDefined();
    expect(e.password).toBeDefined();
  });

  it('exige confirmación y usuario válido en registro', () => {
    const e = validateSignUp({ username: 'a', email: 'dev@devtap.app', password: '12345678', confirm: 'x' });
    expect(e.username).toBeDefined();
    expect(e.confirm).toBeDefined();
  });
});
