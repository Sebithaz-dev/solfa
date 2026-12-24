import { shuffle, type Rng } from "./rng";

export interface BalancedPicker<T> {
  readonly size: number;
  /** Devuelve el siguiente elemento; cada uno aparece una vez por bolsa. */
  next(): T;
  remaining(): number;
}

/**
 * Bolsa aleatoria equilibrada: recorre todos los elementos en orden aleatorio
 * antes de repetir cualquiera y evita que el primero de una nueva bolsa sea
 * igual al último elemento extraído de la bolsa anterior.
 */
export function createBalancedPicker<T>(
  items: readonly T[],
  rng: Rng,
  keyOf: (item: T) => string,
): BalancedPicker<T> {
  if (items.length === 0) {
    throw new Error("No hay candidatos para generar ejercicios");
  }

  const uniqueKeys = new Set(items.map(keyOf));
  if (uniqueKeys.size !== items.length) {
    throw new Error("Los candidatos deben tener claves únicas");
  }

  let bag: T[] = shuffle(items, rng);
  let lastKey: string | null = null;

  return {
    size: items.length,
    remaining() {
      return bag.length;
    },
    next() {
      if (bag.length === 0) {
        bag = shuffle(items, rng);
        if (
          bag.length > 1 &&
          lastKey !== null &&
          keyOf(bag[bag.length - 1]) === lastKey
        ) {
          const swapIndex = Math.floor(rng() * (bag.length - 1));
          const lastIndex = bag.length - 1;
          [bag[swapIndex], bag[lastIndex]] = [bag[lastIndex], bag[swapIndex]];
        }
      }

      const item = bag.pop() as T;
      lastKey = keyOf(item);
      return item;
    },
  };
}
