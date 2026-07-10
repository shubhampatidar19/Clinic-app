export interface DeviceMeta {
  deviceId: string;
  deviceName: string;
  userEmail: string;
  userRole: string;
  lastSyncTime: string;
  isOnline: boolean;
  loginTime: string;
}

export interface SyncQueueItem {
  id: string; // UUID
  tableName: "patients" | "visit_history" | "patient_credit_logs" | "medicines" | "bills" | "dealers" | "dealer_payments" | "purchases" | "audit_logs";
  action: "INSERT" | "UPDATE" | "DELETE";
  recordId: string;
  data: any;
  clientTimestamp: number;
}

export interface SyncResult {
  syncedIds: string[];
  pulledRecords: {
    patients: any[];
    visitHistory: any[];
    patientCreditLogs: any[];
    medicines: any[];
    bills: any[];
    dealers: any[];
    dealerPayments: any[];
    purchases: any[];
    auditLogs: any[];
  };
}

export interface DashboardSummary {
  devices: DeviceMeta[];
  logs: any[];
}

export interface DatabaseProvider {
  sync(deviceMeta: DeviceMeta, pendingQueue: SyncQueueItem[], clientLastSyncDate: Date, serverTimeISO: string): Promise<SyncResult>;
  getDashboardSummary(): Promise<DashboardSummary>;
  resetDatabase(): Promise<void>;
}
