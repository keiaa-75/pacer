import { describe, it, expect, beforeEach } from 'vitest';
import { OfflineQueue, InMemoryStorage } from '../queue';
import type { CreateAssessmentPayload } from '../types';

describe('OfflineQueue', () => {
  let queue: OfflineQueue;
  let storage: InMemoryStorage;

  beforeEach(() => {
    storage = new InMemoryStorage();
    queue = new OfflineQueue(storage);
  });

  describe('enqueue', () => {
    it('should enqueue an action with generated id and timestamp', async () => {
      const action = await queue.enqueue('CREATE_ASSESSMENT', {
        sessionId: 's1',
        studentId: 'u1',
        testId: 'bmi',
        rawInput: { weight: 70, height: 1.75 },
        computed: { classification: 'Normal', points: 5 },
        configVersion: '1.0.0',
      });

      expect(action.id).toBeDefined();
      expect(action.type).toBe('CREATE_ASSESSMENT');
      expect(action.status).toBe('pending');
      expect(action.retryCount).toBe(0);
      expect(action.timestamp).toBeGreaterThan(0);
    });

    it('should maintain FIFO order', async () => {
      const first = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      const second = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'step-test' } as any);

      const all = await queue.getAll();
      expect(all[0].id).toBe(first.id);
      expect(all[1].id).toBe(second.id);
    });
  });

  describe('dequeue', () => {
    it('should remove and return the first action', async () => {
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'step-test' } as any);

      const first = await queue.dequeue();
      expect((first?.payload as CreateAssessmentPayload | undefined)?.testId).toBe('bmi');

      const second = await queue.dequeue();
      expect((second?.payload as CreateAssessmentPayload | undefined)?.testId).toBe('step-test');

      const third = await queue.dequeue();
      expect(third).toBeNull();
    });
  });

  describe('peek', () => {
    it('should return the first action without removing it', async () => {
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);

      const peeked = await queue.peek();
      expect((peeked?.payload as CreateAssessmentPayload | undefined)?.testId).toBe('bmi');

      const all = await queue.getAll();
      expect(all.length).toBe(1);
    });

    it('should return null when queue is empty', async () => {
      const peeked = await queue.peek();
      expect(peeked).toBeNull();
    });
  });

  describe('update', () => {
    it('should update an existing action', async () => {
      const action = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      
      action.status = 'syncing';
      await queue.update(action);

      const updated = await queue.getById(action.id);
      expect(updated?.status).toBe('syncing');
    });

    it('should throw when action not found', async () => {
      const fakeAction = {
        id: 'nonexistent',
        type: 'CREATE_ASSESSMENT' as const,
        payload: {} as any,
        timestamp: Date.now(),
        status: 'pending' as const,
        retryCount: 0,
      };

      await expect(queue.update(fakeAction)).rejects.toThrow('not found');
    });
  });

  describe('remove', () => {
    it('should remove an action by id', async () => {
      const action = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      await queue.remove(action.id);

      const all = await queue.getAll();
      expect(all.length).toBe(0);
    });

    it('should not throw when removing nonexistent action', async () => {
      await expect(queue.remove('nonexistent')).resolves.not.toThrow();
    });
  });

  describe('clear', () => {
    it('should remove all actions', async () => {
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'step-test' } as any);

      await queue.clear();

      const all = await queue.getAll();
      expect(all.length).toBe(0);
    });
  });

  describe('getState', () => {
    it('should return queue state with counts', async () => {
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      const action2 = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'step-test' } as any);
      const action3 = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'sit-and-reach' } as any);

      action2.status = 'syncing';
      await queue.update(action2);

      action3.status = 'failed';
      action3.error = 'Network error';
      await queue.update(action3);

      const state = await queue.getState();
      expect(state.actions.length).toBe(3);
      expect(state.isSyncing).toBe(true);
      expect(state.pendingCount).toBe(1);
      expect(state.failedCount).toBe(1);
    });

    it('should track last sync time', async () => {
      const action1 = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);
      action1.status = 'synced';
      action1.timestamp = 1000;
      await queue.update(action1);

      const action2 = await queue.enqueue('CREATE_ASSESSMENT', { testId: 'step-test' } as any);
      action2.status = 'synced';
      action2.timestamp = 2000;
      await queue.update(action2);

      const state = await queue.getState();
      expect(state.lastSyncTime).toBe(2000);
    });

    it('should return null lastSyncTime when no synced actions', async () => {
      await queue.enqueue('CREATE_ASSESSMENT', { testId: 'bmi' } as any);

      const state = await queue.getState();
      expect(state.lastSyncTime).toBeNull();
    });
  });
});