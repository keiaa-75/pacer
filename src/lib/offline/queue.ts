import type { PendingAction, QueueState, ActionType, ActionPayload } from './types';

export interface Queue {
  enqueue(type: ActionType, payload: ActionPayload): Promise<PendingAction>;
  dequeue(): Promise<PendingAction | null>;
  peek(): Promise<PendingAction | null>;
  getAll(): Promise<PendingAction[]>;
  getById(id: string): Promise<PendingAction | null>;
  update(action: PendingAction): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
  getState(): Promise<QueueState>;
}

export class OfflineQueue implements Queue {
  private storage: StorageAdapter;
  private queueKey = 'pacer-offline-queue';

  constructor(storage: StorageAdapter) {
    this.storage = storage;
  }

  private async getQueue(): Promise<PendingAction[]> {
    const queue = await this.storage.get(this.queueKey);
    return queue || [];
  }

  private async saveQueue(queue: PendingAction[]): Promise<void> {
    await this.storage.set(this.queueKey, queue);
  }

  async enqueue(type: ActionType, payload: ActionPayload): Promise<PendingAction> {
    const queue = await this.getQueue();
    const newAction: PendingAction = {
      id: crypto.randomUUID(),
      type,
      payload,
      timestamp: Date.now(),
      status: 'pending',
      retryCount: 0,
    };

    queue.push(newAction);
    await this.saveQueue(queue);

    return newAction;
  }

  async dequeue(): Promise<PendingAction | null> {
    const queue = await this.getQueue();
    if (queue.length === 0) return null;

    const action = queue.shift()!;
    await this.saveQueue(queue);

    return action;
  }

  async peek(): Promise<PendingAction | null> {
    const queue = await this.getQueue();
    return queue.length > 0 ? queue[0] : null;
  }

  async getAll(): Promise<PendingAction[]> {
    return await this.getQueue();
  }

  async getById(id: string): Promise<PendingAction | null> {
    const queue = await this.getQueue();
    return queue.find(a => a.id === id) || null;
  }

  async update(action: PendingAction): Promise<void> {
    const queue = await this.getQueue();
    const index = queue.findIndex(a => a.id === action.id);

    if (index === -1) {
      throw new Error(`Action ${action.id} not found in queue`);
    }

    queue[index] = action;
    await this.saveQueue(queue);
  }

  async remove(id: string): Promise<void> {
    const queue = await this.getQueue();
    const filtered = queue.filter(a => a.id !== id);
    await this.saveQueue(filtered);
  }

  async clear(): Promise<void> {
    await this.saveQueue([]);
  }

  async getState(): Promise<QueueState> {
    const actions = await this.getQueue();
    const isSyncing = actions.some(a => a.status === 'syncing');
    const pendingCount = actions.filter(a => a.status === 'pending').length;
    const failedCount = actions.filter(a => a.status === 'failed').length;
    
    const syncedActions = actions.filter(a => a.status === 'synced');
    const lastSyncTime = syncedActions.length > 0
      ? Math.max(...syncedActions.map(a => a.timestamp))
      : null;

    return {
      actions,
      isSyncing,
      lastSyncTime,
      pendingCount,
      failedCount,
    };
  }
}

export interface StorageAdapter {
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

export class InMemoryStorage implements StorageAdapter {
  private store = new Map<string, any>();

  async get(key: string): Promise<any> {
    return this.store.get(key);
  }

  async set(key: string, value: any): Promise<void> {
    this.store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async clear(): Promise<void> {
    this.store.clear();
  }
}

export class IndexedDBStorage implements StorageAdapter {
  private dbName: string;
  private storeName: string;
  private db: IDBDatabase | null = null;

  constructor(dbName: string = 'pacer-offline', storeName: string = 'queue') {
    this.dbName = dbName;
    this.storeName = storeName;
  }

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
    });
  }

  async get(key: string): Promise<any> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result?.value);
    });
  }

  async set(key: string, value: any): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put({ id: key, value });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async delete(key: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async clear(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}