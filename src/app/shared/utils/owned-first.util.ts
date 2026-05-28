export function byOwnedThenName<T extends { name: string }>(
  items: readonly T[],
  isOwned: (item: T) => boolean
): T[] {
  return [...items].sort((a, b) => {
    const ownedA = isOwned(a);
    const ownedB = isOwned(b);

    if (ownedA && !ownedB) {
      return -1;
    }

    if (!ownedA && ownedB) {
      return 1;
    }

    return a.name.localeCompare(b.name);
  });
}
