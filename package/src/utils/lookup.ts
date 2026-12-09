/** The entry of `table` for `key`; `undefined` for a key it does not have, even one every object has, such as `constructor`, which data from a server can hold */
export function lookup<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(table, key) ? table[key] : undefined;
}
