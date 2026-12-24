import {
  createDefaultState,
  parsePersistedState,
  serializePersistedState,
  STORAGE_KEY,
  type PersistedState,
} from "./schema";

export function loadPersistedState(): PersistedState {
  if (typeof window === "undefined") return createDefaultState();

  try {
    return parsePersistedState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Navegadores con almacenamiento bloqueado (modo privado estricto, etc.).
    return createDefaultState();
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, serializePersistedState(state));
  } catch {
    // Si el almacenamiento está lleno o bloqueado, la app sigue funcionando
    // durante la sesión actual sin romper la experiencia.
  }
}
