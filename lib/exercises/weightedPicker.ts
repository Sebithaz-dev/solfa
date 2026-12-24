import { type Rng } from "./rng";

export interface WeightedPicker<T> {
  readonly size: number;
  /** Devuelve el siguiente elemento con probabilidad proporcional a su peso. */
  next(): T;
}

export interface WeightedPickerInput<T> {
  readonly item: T;
  readonly weight: number;
}

/**
 * Bolsa ponderada con reemplazo: los elementos con más peso salen con más
 * frecuencia y nunca se repite el mismo elemento dos veces seguidas cuando
 * hay más de uno disponible.
 */
export function createWeightedPicker<T>(
  entries: readonly WeightedPickerInput<T>[],
  rng: Rng,
  keyOf: (item: T) => string,
): WeightedPicker<T> {
  if (entries.length === 0) {
    throw new Error("No hay candidatos para generar ejercicios");
  }

  const uniqueKeys = new Set(entries.map((entry) => keyOf(entry.item)));
  if (uniqueKeys.size !== entries.length) {
    throw new Error("Los candidatos deben tener claves únicas");
  }

  const normalized = entries.map((entry) => {
    if (
      typeof entry.weight !== "number" ||
      !Number.isFinite(entry.weight) ||
      entry.weight <= 0
    ) {
      throw new Error("Los pesos de los candidatos deben ser positivos");
    }
    return entry;
  });

  let lastKey: string | null = null;

  return {
    size: normalized.length,
    next() {
      const available =
        normalized.length > 1
          ? normalized.filter((entry) => keyOf(entry.item) !== lastKey)
          : normalized;
      const pool = available.length > 0 ? available : normalized;
      const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);

      let target = rng() * totalWeight;
      let chosen = pool[pool.length - 1];
      for (const entry of pool) {
        target -= entry.weight;
        if (target < 0) {
          chosen = entry;
          break;
        }
      }

      lastKey = keyOf(chosen.item);
      return chosen.item;
    },
  };
}
