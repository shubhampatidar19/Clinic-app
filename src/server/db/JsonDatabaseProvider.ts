import fs from "fs";
import path from "path";
import { DatabaseProvider, DeviceMeta, SyncQueueItem, SyncResult, DashboardSummary } from "./DatabaseProvider";

const DATA_STORE_PATH = path.join(process.cwd(), "central_data_store.json");

export class JsonDatabaseProvider implements DatabaseProvider {
  private defaultStore: any;

  constructor(defaultStore: any) {
    this.defaultStore = defaultStore;
  }

  private readDatabase() {
    try {
      if (fs.existsSync(DATA_STORE_PATH)) {
        const raw = fs.readFileSync(DATA_STORE_PATH, "utf-8");
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn("Failed to read store, falling back to defaults", e);
    }
    return JSON.parse(JSON.stringify(this.defaultStore));
  }

  private writeDatabase(data: any) {
    fs.writeFileSync(DATA_STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  }

  async sync(deviceMeta: DeviceMeta, pendingQueue: SyncQueueItem[], clientLastSyncDate: Date, serverTimeISO: string): Promise<SyncResult> {
    const db = this.readDatabase();
    
    // Track / Register Active Device Connection
    const existingDeviceIndex = db.devices?.findIndex((d: any) => d.deviceId === deviceMeta.deviceId) ?? -1;
    if (!db.devices) db.devices = [];
    
    if (existingDeviceIndex >= 0) {
      db.devices[existingDeviceIndex] = {
        ...db.devices[existingDeviceIndex],
        ...deviceMeta
      };
    } else {
      db.devices.push(deviceMeta);
    }
    
    if (!db.audit_logs) db.audit_logs = [];

    const syncedIds: string[] = [];

    // Process uploaded queue items
    if (Array.isArray(pendingQueue) && pendingQueue.length > 0) {
      pendingQueue.forEach((item: any) => {
        const { id, tableName, action, recordId, data } = item;
        
        if (!tableName || !db[tableName]) {
          if (!db[tableName]) db[tableName] = []; // initialize if missing
        }
        
        const recordsList = db[tableName];
        const recordIndex = recordsList.findIndex((r: any) => r.id === recordId);

        // Simple Last-Write-Wins and Conflict Resolution with record merging
        if (action === "INSERT") {
          if (recordIndex === -1) {
            recordsList.push({ ...data, updatedAt: serverTimeISO });
          } else {
            recordsList[recordIndex] = {
              ...recordsList[recordIndex],
              ...data,
              updatedAt: serverTimeISO
            };
          }
        } else if (action === "UPDATE") {
          if (recordIndex >= 0) {
            recordsList[recordIndex] = {
              ...recordsList[recordIndex],
              ...data,
              updatedAt: serverTimeISO
            };
          } else {
            recordsList.push({ ...data, updatedAt: serverTimeISO });
          }
        } else if (action === "DELETE") {
          if (recordIndex >= 0) {
            recordsList[recordIndex].isDeleted = true;
            recordsList[recordIndex].updatedAt = serverTimeISO;
          } else {
            recordsList.push({ id: recordId, isDeleted: true, updatedAt: serverTimeISO });
          }
        }

        db.audit_logs.push({
          id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: serverTimeISO,
          user: deviceMeta.userEmail || "Anonymous",
          device: deviceMeta.deviceName || "Android Device",
          action: `${action}_${tableName.toUpperCase()}`,
          details: `Synced record ${recordId} from device.`
        });

        syncedIds.push(id);
      });

      this.writeDatabase(db);
    }

    const filterUpdates = (list: any[]) => {
      if (!list) return [];
      return list.filter((r: any) => {
        const recordDate = new Date(r.updatedAt || r.createdAt || 0);
        return recordDate > clientLastSyncDate;
      });
    };

    return {
      syncedIds,
      pulledRecords: {
        patients: filterUpdates(db.patients),
        visitHistory: filterUpdates(db.visit_history),
        patientCreditLogs: filterUpdates(db.patient_credit_logs),
        medicines: filterUpdates(db.medicines),
        bills: filterUpdates(db.bills),
        dealers: filterUpdates(db.dealers),
        dealerPayments: filterUpdates(db.dealer_payments),
        purchases: filterUpdates(db.purchases),
        auditLogs: db.audit_logs.slice(-100)
      }
    };
  }

  async getDashboardSummary(): Promise<DashboardSummary> {
    const db = this.readDatabase();
    return {
      devices: db.devices || [],
      logs: (db.audit_logs || []).slice(-50)
    };
  }

  async resetDatabase(): Promise<void> {
    this.writeDatabase(this.defaultStore);
  }
}
