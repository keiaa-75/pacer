export type ActionType =
  | 'CREATE_ASSESSMENT'
  | 'UPDATE_ASSESSMENT'
  | 'FLAG_ASSESSMENT'
  | 'REQUEST_EXEMPTION';

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface CreateAssessmentPayload {
  sessionId: string;
  studentId: string;
  testId: string;
  rawInput: any;
  computed: {
    classification: string | null;
    points: number | null;
  };
  configVersion: string;
}

export interface UpdateAssessmentPayload {
  assessmentId: string;
  rawInput: any;
  computed: {
    classification: string | null;
    points: number | null;
  };
  configVersion: string;
}

export interface FlagAssessmentPayload {
  assessmentId: string;
  reason: string;
}

export interface RequestExemptionPayload {
  sessionId: string;
  studentId: string;
  testId: string;
  reason: string;
}

export type ActionPayload =
  | CreateAssessmentPayload
  | UpdateAssessmentPayload
  | FlagAssessmentPayload
  | RequestExemptionPayload;

export interface PendingAction {
  id: string;
  type: ActionType;
  payload: ActionPayload;
  timestamp: number;
  status: SyncStatus;
  retryCount: number;
  error?: string;
}

export interface QueueState {
  actions: PendingAction[];
  isSyncing: boolean;
  lastSyncTime: number | null;
  pendingCount: number;
  failedCount: number;
}

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  errors: Array<{ actionId: string; error: string }>;
}