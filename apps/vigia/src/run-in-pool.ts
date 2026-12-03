/** Roda as tarefas com no máximo `limit` ao mesmo tempo, para não pesar nos apps nem no banco. */
export async function runInPool<T>(
  items: readonly T[],
  limit: number,
  run: (item: T) => Promise<void>,
): Promise<void> {
  // Um só iterador para todos: cada um pega o próximo item livre.
  const queue = items.values();
  async function worker(): Promise<void> {
    for (const item of queue) await run(item);
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
