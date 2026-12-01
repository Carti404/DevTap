/** Almacenamiento clave-valor mínimo. No es seguro: nunca guardar secretos ni datos personales. */
export interface KeyValueStorage {
  read(key: string): string | null;
  write(key: string, value: string): void;
}

export class WebKeyValueStorage implements KeyValueStorage {
  read(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  write(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Modo privado o cuota llena: el ajuste vive solo en memoria esta sesión.
    }
  }
}
