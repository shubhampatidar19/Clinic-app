import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, gt } from "drizzle-orm";
import { DatabaseProvider, DeviceMeta, SyncQueueItem, SyncResult, DashboardSummary } from "./DatabaseProvider";
import * as schema from "./schema";

export class PostgresDatabaseProvider implements DatabaseProvider {
  private db: ReturnType<typeof drizzle>;

  constructor(connectionString: string) {
    const client = postgres(connectionString);
    this.db = drizzle(client, { schema });
  }

  async sync(deviceMeta: DeviceMeta, pendingQueue: SyncQueueItem[], clientLastSyncDate: Date, serverTimeISO: string): Promise<SyncResult> {
    const syncedIds: string[] = [];

    await this.db.transaction(async (tx) => {
      // Upsert device
      const existingDevice = await tx.select().from(schema.devices).where(eq(schema.devices.deviceId, deviceMeta.deviceId));
      if (existingDevice.length > 0) {
        await tx.update(schema.devices).set(deviceMeta).where(eq(schema.devices.deviceId, deviceMeta.deviceId));
      } else {
        await tx.insert(schema.devices).values(deviceMeta);
      }

      // Process queue
      for (const item of pendingQueue) {
        const { id, tableName, action, recordId, data } = item;
        const targetTable = (schema.tableMap as any)[tableName];
        
        if (!targetTable) continue;

        const existing = await tx.select().from(targetTable).where(eq(targetTable.id, recordId));

        if (action === "INSERT" || action === "UPDATE") {
          const mergedData = existing.length > 0 ? { ...existing[0].data, ...data, updatedAt: serverTimeISO } : { ...data, updatedAt: serverTimeISO };
          
          if (existing.length > 0) {
            await tx.update(targetTable).set({
              updatedAt: serverTimeISO,
              isDeleted: false,
              data: mergedData
            }).where(eq(targetTable.id, recordId));
          } else {
            await tx.insert(targetTable).values({
              id: recordId,
              updatedAt: serverTimeISO,
              createdAt: serverTimeISO,
              isDeleted: false,
              data: mergedData
            });
          }
        } else if (action === "DELETE") {
          if (existing.length > 0) {
            await tx.update(targetTable).set({
              updatedAt: serverTimeISO,
              isDeleted: true
            }).where(eq(targetTable.id, recordId));
          } else {
            await tx.insert(targetTable).values({
              id: recordId,
              updatedAt: serverTimeISO,
              createdAt: serverTimeISO,
              isDeleted: true,
              data: {}
            });
          }
        }

        // Add audit log
        await tx.insert(schema.auditLogs).values({
          id: `aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          timestamp: serverTimeISO,
          user: deviceMeta.userEmail || "Anonymous",
          device: deviceMeta.deviceName || "Android Device",
          action: `${action}_${tableName.toUpperCase()}`,
          details: `Synced record ${recordId} from device.`
        });

        syncedIds.push(id);
      }
    });

    // Pull records updated since clientLastSyncDate
    const clientLastSyncStr = clientLastSyncDate.toISOString();
    
    const pulledRecords: any = {
      patients: [], visitHistory: [], patientCreditLogs: [], medicines: [],
      bills: [], dealers: [], dealerPayments: [], purchases: [], auditLogs: []
    };

    const fetchUpdated = async (table: any) => {
      const rows = await this.db.select().from(table).where(gt(table.updatedAt, clientLastSyncStr));
      return rows.map((r: any) => ({ ...r.data, id: r.id, isDeleted: r.isDeleted }));
    };

    pulledRecords.patients = await fetchUpdated(schema.patients);
    pulledRecords.visitHistory = await fetchUpdated(schema.visitHistory);
    pulledRecords.patientCreditLogs = await fetchUpdated(schema.patientCreditLogs);
    pulledRecords.medicines = await fetchUpdated(schema.medicines);
    pulledRecords.bills = await fetchUpdated(schema.bills);
    pulledRecords.dealers = await fetchUpdated(schema.dealers);
    pulledRecords.dealerPayments = await fetchUpdated(schema.dealerPayments);
    pulledRecords.purchases = await fetchUpdated(schema.purchases);
    
    // Recent logs
    const logs = await this.db.select().from(schema.auditLogs).orderBy(schema.auditLogs.timestamp).limit(100);
    pulledRecords.auditLogs = logs;

    return { syncedIds, pulledRecords };
  }

  async getDashboardSummary(): Promise<DashboardSummary> {
    const devices = await this.db.select().from(schema.devices);
    const logs = await this.db.select().from(schema.auditLogs).orderBy(schema.auditLogs.timestamp).limit(50);
    return { devices, logs };
  }

  async resetDatabase(): Promise<void> {
    // In a real PG scenario, we would truncate all tables and re-seed defaults.
    // For safety, we only do this if specifically requested.
    throw new Error("Reset database is not permitted in Postgres production mode.");
  }
}
