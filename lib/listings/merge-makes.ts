/** Feeds spell a make two ways ("Peugeot", "PEUGEOT"): one entry per make, keeping the first one's place and name. */
export function mergeMakesByName<T extends { value: string; count: number }>(makes: readonly T[]): T[] {
  const byName = new Map<string, T>();
  for (const m of makes) {
    const key = m.value.trim().toLowerCase();
    const seen = byName.get(key);
    byName.set(key, seen ? { ...seen, count: seen.count + m.count } : m);
  }
  return [...byName.values()];
}
