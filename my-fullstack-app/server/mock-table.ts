export class MockTable<T extends { id: number }> {
  private items: Map<number, T>;
  private nextId: number;

  constructor(initialData: T[] = []) {
    this.items = new Map(initialData.map((item) => [item.id, item]));
    const maxId = Math.max(0, ...this.items.keys());
    this.nextId = maxId + 1;
  }

  getAll(): T[] {
    return Array.from(this.items.values());
  }

  getById(id: number): T | undefined {
    return this.items.get(id);
  }

  findMany(predicate: (item: T) => boolean): T[] {
    return this.getAll().filter(predicate);
  }

  create(data: Omit<T, 'id'>): T {
    const newItem = {
      ...data,
      id: this.nextId++,
    } as T;

    this.items.set(newItem.id, newItem);
    return newItem;
  }

  update(id: number, data: Partial<Omit<T, 'id'>>): T | null {
    const existing = this.items.get(id);
    if (!existing) return null;

    const updated = { ...existing, ...data };
    this.items.set(id, updated);
    return updated;
  }

  delete(id: number): boolean {
    return this.items.delete(id);
  }
}