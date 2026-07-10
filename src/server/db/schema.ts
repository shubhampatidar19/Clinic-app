import { pgTable, text, timestamp, boolean, jsonb, integer, real } from "drizzle-orm/pg-core";

export const devices = pgTable("devices", {
  deviceId: text("device_id").primaryKey(),
  deviceName: text("device_name").notNull(),
  userEmail: text("user_email").notNull(),
  userRole: text("user_role").notNull(),
  lastSyncTime: text("last_sync_time").notNull(),
  isOnline: boolean("is_online").notNull(),
  loginTime: text("login_time").notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  timestamp: text("timestamp").notNull(),
  user: text("user").notNull(),
  device: text("device").notNull(),
  action: text("action").notNull(),
  details: text("details").notNull(),
});

// For generic sync collections that might evolve rapidly in the offline-first model,
// we use a hybrid approach: strict primary keys and sync metadata, with JSONB for the flexible document data
// This perfectly supports the "offline-first NoSQL-like sync" while providing PostgreSQL durability.

export const patients = pgTable("patients", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const visitHistory = pgTable("visit_history", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const patientCreditLogs = pgTable("patient_credit_logs", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const medicines = pgTable("medicines", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const bills = pgTable("bills", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const dealers = pgTable("dealers", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const dealerPayments = pgTable("dealer_payments", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const purchases = pgTable("purchases", {
  id: text("id").primaryKey(),
  updatedAt: text("updated_at").notNull(),
  createdAt: text("created_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(),
  data: jsonb("data").notNull(),
});

export const tableMap = {
  patients,
  visit_history: visitHistory,
  patient_credit_logs: patientCreditLogs,
  medicines,
  bills,
  dealers,
  dealer_payments: dealerPayments,
  purchases,
};
