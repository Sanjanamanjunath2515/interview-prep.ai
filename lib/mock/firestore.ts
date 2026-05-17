// Mock Database — in-memory store that works on the server (and client when available)

const MOCK_DB_STORAGE_KEY = "mock_database";

interface MockCollection {
  [docId: string]: Record<string, unknown>;
}

interface MockDatabase {
  [collectionName: string]: MockCollection;
}

declare global {
  // eslint-disable-next-line no-var
  var __mockDatabase: MockDatabase | undefined;
}

function getStore(): MockDatabase {
  if (typeof globalThis !== "undefined") {
    if (!globalThis.__mockDatabase) {
      globalThis.__mockDatabase = {};
    }
    return globalThis.__mockDatabase;
  }
  return {};
}

function hydrateFromLocalStorage() {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(MOCK_DB_STORAGE_KEY);
  if (!stored) return;
  try {
    const parsed = JSON.parse(stored) as MockDatabase;
    const store = getStore();
    Object.assign(store, parsed);
  } catch {
    /* ignore corrupt data */
  }
}

function persistToLocalStorage() {
  if (typeof window === "undefined") return;
  localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(getStore()));
}

class MockDocumentReference {
  constructor(
    private collectionPath: string,
    private docId: string
  ) {}

  async set(data: Record<string, unknown>) {
    const store = getStore();
    if (!store[this.collectionPath]) store[this.collectionPath] = {};
    store[this.collectionPath][this.docId] = { ...data, id: this.docId };
    persistToLocalStorage();
  }

  async get() {
    const data = getStore()[this.collectionPath]?.[this.docId];
    return {
      exists: !!data,
      id: this.docId,
      data: () => data || null,
    };
  }

  collection(subPath: string) {
    return new MockCollectionReference(
      `${this.collectionPath}/${this.docId}/${subPath}`
    );
  }
}

class MockQuery {
  constructor(
    private collectionPath: string,
    private constraints: { field: string; operator: string; value: unknown }[] = [],
    private options: {
      orderBy?: { field: string; direction: "asc" | "desc" };
      limit?: number;
    } = {}
  ) {}

  where(field: string, operator: string, value: unknown) {
    return new MockQuery(this.collectionPath, [
      ...this.constraints,
      { field, operator, value },
    ], this.options);
  }

  orderBy(field: string, direction?: "asc" | "desc") {
    return new MockQuery(this.collectionPath, this.constraints, {
      ...this.options,
      orderBy: { field, direction: direction || "asc" },
    });
  }

  limit(n: number) {
    return new MockQuery(this.collectionPath, this.constraints, {
      ...this.options,
      limit: n,
    });
  }

  async get() {
    return new MockQuerySnapshot(
      this.collectionPath,
      this.constraints,
      this.options
    );
  }
}

class MockQuerySnapshot {
  docs: { id: string; data: () => Record<string, unknown> }[];
  empty: boolean;

  constructor(
    collectionPath: string,
    constraints: { field: string; operator: string; value: unknown }[],
    options: {
      orderBy?: { field: string; direction: "asc" | "desc" };
      limit?: number;
    }
  ) {
    hydrateFromLocalStorage();
    const store = getStore();
    let results = Object.entries(store[collectionPath] || {}).map(
      ([id, data]) => ({ id, data: () => data })
    );

    results = results.filter((doc) =>
      constraints.every((c) => {
        const value = doc.data()[c.field];
        switch (c.operator) {
          case "==":
            return value === c.value;
          case "!=":
            return value !== c.value;
          default:
            return true;
        }
      })
    );

    if (options.orderBy) {
      const { field, direction } = options.orderBy;
      results.sort((a, b) => {
        const aVal = a.data()[field] as string | number;
        const bVal = b.data()[field] as string | number;
        if (aVal < bVal) return direction === "asc" ? -1 : 1;
        if (aVal > bVal) return direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    if (options.limit) results = results.slice(0, options.limit);

    this.docs = results;
    this.empty = results.length === 0;
  }
}

class MockCollectionReference {
  constructor(private collectionPath: string) {
    hydrateFromLocalStorage();
    const store = getStore();
    if (!store[collectionPath]) store[collectionPath] = {};
  }

  doc(docId?: string) {
    const id =
      docId || `doc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    return new MockDocumentReference(this.collectionPath, id);
  }

  where(field: string, operator: string, value: unknown) {
    return new MockQuery(this.collectionPath, [{ field, operator, value }]);
  }

  orderBy(field: string, direction?: "asc" | "desc") {
    return new MockQuery(this.collectionPath, [], {
      orderBy: { field, direction: direction || "asc" },
    });
  }

  add(data: Record<string, unknown>) {
    const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    return this.doc(docId)
      .set(data)
      .then(() => ({ id: docId }));
  }

  async get() {
    return new MockQuerySnapshot(this.collectionPath, [], {});
  }
}

export const db = {
  collection(path: string) {
    return new MockCollectionReference(path);
  },
};

export function getFirestore() {
  return db;
}

export function clearMockDatabase() {
  if (typeof globalThis !== "undefined") {
    globalThis.__mockDatabase = {};
  }
  if (typeof window !== "undefined") {
    localStorage.removeItem(MOCK_DB_STORAGE_KEY);
  }
}
