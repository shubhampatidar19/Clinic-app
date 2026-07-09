/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  OWNER = "Owner",
  MANAGER = "Manager",
  CASHIER = "Cashier/Employee",
  DOCTOR = "Doctor",
  PHARMACIST = "Pharmacist"
}

export enum MedicineCategory {
  TABLETS = "Tablets",
  CAPSULES = "Capsules",
  SYRUPS = "Syrups",
  INJECTIONS = "Injections",
  CREAMS = "Creams",
  OINTMENTS = "Ointments",
  DROPS = "Drops",
  SURGICAL = "Surgical",
  CONSUMABLES = "Consumables",
  AYURVEDIC = "Ayurvedic",
  VETERINARY = "Veterinary",
  OTHERS = "Others"
}

export interface Patient {
  id: string; // UUID
  name: string;
  mobile: string;
  outstandingDue: number;
  totalSpent: number;
  totalVisits: number;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface VisitHistory {
  id: string; // UUID
  patientId: string;
  visitDate: string;
  symptoms: string;
  diagnosis: string;
  prescriptionText: string;
  doctorNotes: string;
  doctorName: string;
  billId?: string; // Optional linked bill
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface PatientCreditLog {
  id: string; // UUID
  patientId: string;
  billId?: string;
  date: string;
  type: "DEBIT" | "CREDIT";
  amount: number;
  description: string;
  balanceAfter: number;
  createdAt: string;
}

export interface Medicine {
  id: string; // UUID
  name: string;
  genericName: string;
  brand: string;
  company: string;
  batchNumber: string;
  expiryDate: string;
  purchasePrice: number; // For lowest unit (e.g. 1 tablet)
  mrp: number; // For lowest unit
  sellingPrice: number; // For lowest unit
  currentStock: number; // in lowest units (tablets)
  minimumStock: number; // in lowest units
  rackNumber: string;
  category: MedicineCategory;
  
  // Unit Conversions
  boxToStrips: number; // e.g. 10 strips per box
  stripToTablets: number; // e.g. 10 tablets per strip
  
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface BillItem {
  medicineId: string;
  name: string;
  batchNumber: string;
  expiryDate: string;
  soldUnitType: "BOX" | "STRIP" | "TABLET";
  quantitySold: number; // in the chosen unit type
  lowestUnitQuantity: number; // fully calculated stock reduction quantity
  pricePerUnit: number; // corresponding to soldUnitType
  mrpPerUnit: number;
  discountPercent: number;
  total: number;
}

export interface Bill {
  id: string; // UUID
  billNumber: string;
  patientId?: string; // Optional (Counter sales can be anonymous)
  patientName: string;
  patientMobile: string;
  dateTime: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paymentMode: "CASH" | "CREDIT";
  paidAmount: number;
  dueAmount: number;
  createdByDevice: string;
  createdByUser: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface Dealer {
  id: string; // UUID
  name: string;
  contact: string;
  address: string;
  totalPurchase: number;
  paidAmount: number;
  remainingBalance: number;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface DealerPayment {
  id: string; // UUID
  dealerId: string;
  date: string;
  amount: number;
  paymentMode: string;
  reference: string;
  createdAt: string;
}

export interface PurchaseItem {
  medicineName: string;
  genericName: string;
  brand: string;
  company: string;
  category: MedicineCategory;
  rackNumber: string;
  batchNumber: string;
  expiryDate: string;
  boxToStrips: number;
  stripToTablets: number;
  
  purchaseUnit: "BOX" | "STRIP" | "TABLET";
  quantity: number; // number of purchaseUnits
  freeQuantity: number; // scheme bonus quantity in purchaseUnits
  purchaseRate: number; // per purchaseUnit
  mrp: number; // per purchaseUnit
  sellingPrice: number; // per purchaseUnit
  gstPercent: number;
  discountPercent: number;
  total: number;
}

export interface PurchaseInvoice {
  id: string; // UUID
  dealerId: string;
  dealerName: string;
  invoiceNumber: string;
  purchaseDate: string;
  items: PurchaseItem[];
  totalAmount: number;
  gstAmount: number;
  discountAmount: number;
  createdByUser: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface DeviceSyncStatus {
  deviceId: string;
  deviceName: string;
  userEmail: string;
  userRole: UserRole;
  lastSyncTime: string;
  isOnline: boolean;
  loginTime: string;
}

export interface SyncPayload {
  deviceId: string;
  deviceName: string;
  userEmail: string;
  userRole: UserRole;
  lastSyncTimestamp: number;
  pendingQueue: SyncQueueItem[];
}

export interface SyncQueueItem {
  id: string; // UUID
  tableName: "patients" | "visit_history" | "patient_credit_logs" | "medicines" | "bills" | "dealers" | "dealer_payments" | "purchases" | "audit_logs";
  action: "INSERT" | "UPDATE" | "DELETE";
  recordId: string;
  data: any;
  clientTimestamp: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  device: string;
  action: string;
  details: string;
}

export interface SyncResponse {
  success: boolean;
  serverTimestamp: number;
  syncedIds: string[]; // operations successfully registered
  pulledRecords: {
    patients: Patient[];
    visitHistory: VisitHistory[];
    patientCreditLogs: PatientCreditLog[];
    medicines: Medicine[];
    bills: Bill[];
    dealers: Dealer[];
    dealerPayments: DealerPayment[];
    purchases: PurchaseInvoice[];
    auditLogs: AuditLog[];
  };
}
