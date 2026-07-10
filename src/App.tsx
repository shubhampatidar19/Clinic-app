/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Patient,
  Medicine,
  Bill,
  PurchaseInvoice,
  Dealer,
  DealerPayment,
  AuditLog,
  UserRole,
  MedicineCategory,
  VisitHistory,
  PatientCreditLog
} from "./types";

// Component imports
import PINLock from "./components/PINLock";
import DeviceSimulator, { SIMULATED_DEVICES } from "./components/DeviceSimulator";
import Dashboard from "./components/Dashboard";
import PatientManagement from "./components/PatientManagement";
import BillingSystem from "./components/BillingSystem";
import InventoryPharmacy from "./components/InventoryPharmacy";
import PurchaseModule from "./components/PurchaseModule";
import DealerLedger from "./components/DealerLedger";
import ReportsModule from "./components/ReportsModule";
import SettingsBackup from "./components/SettingsBackup";

import {
  Activity,
  Users,
  ShoppingCart,
  Layers,
  ShoppingBag,
  TrendingUp,
  Wallet,
  Settings,
  LogOut,
  RefreshCw,
  Clock,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";

// ================= INITIAL SEED DATA =================
const DEFAULT_DEALERS: Dealer[] = [
  {
    id: "dealer-1",
    name: "Aman Pharma Distributors",
    contact: "9876543210",
    address: "12, Commercial Complex, Indore (M.P)",
    totalPurchase: 45000,
    paidAmount: 35000,
    remainingBalance: 10000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  },
  {
    id: "dealer-2",
    name: "Sanofi Abbott Allied Distributors",
    contact: "7890123456",
    address: "B-2, Industrial Area, Dewas (M.P)",
    totalPurchase: 18000,
    paidAmount: 18000,
    remainingBalance: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const DEFAULT_MEDICINES: Medicine[] = [
  {
    id: "med-1",
    name: "Paracetamol 650mg (Dolo)",
    genericName: "Paracetamol 650mg",
    brand: "Dolo 650",
    company: "Micro Labs Ltd",
    batchNumber: "B-PAR882",
    expiryDate: "2027-08-31",
    purchasePrice: 1.2,
    mrp: 2.2,
    sellingPrice: 1.8,
    gstPercent: 12,
    currentStock: 250,
    minimumStock: 40,
    rackNumber: "Shelf A-01",
    category: "Tablets",
    boxToStrips: 10,
    stripToTablets: 15,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  },
  {
    id: "med-2",
    name: "Amoxicillin 500mg (Novamox)",
    genericName: "Amoxicillin Trihydrate 500mg",
    brand: "Novamox 500",
    company: "Cipla Ltd",
    batchNumber: "B-AMX401",
    expiryDate: "2026-11-30",
    purchasePrice: 4.5,
    mrp: 8.0,
    sellingPrice: 7.2,
    gstPercent: 12,
    currentStock: 15,
    minimumStock: 50,
    rackNumber: "Shelf B-03",
    category: "Capsules",
    boxToStrips: 10,
    stripToTablets: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  },
  {
    id: "med-3",
    name: "Cough Syrup (Ascoril LS)",
    genericName: "Ambroxol Hydrochloride + Levosalbutamol",
    brand: "Ascoril LS",
    company: "Glenmark Pharmaceuticals",
    batchNumber: "B-ASC910",
    expiryDate: "2026-04-15",
    purchasePrice: 45.0,
    mrp: 85.0,
    sellingPrice: 78.0,
    gstPercent: 12,
    currentStock: 60,
    minimumStock: 10,
    rackNumber: "Fridge Row 2",
    category: "Syrups",
    boxToStrips: 1,
    stripToTablets: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  },
  {
    id: "med-4",
    name: "Loperamide 2mg (Imodium)",
    genericName: "Loperamide Hydrochloride 2mg",
    brand: "Imoquin",
    company: "Janssen Pharmaceutica",
    batchNumber: "B-LOP221",
    expiryDate: "2025-12-31",
    purchasePrice: 0.8,
    mrp: 1.8,
    sellingPrice: 1.5,
    gstPercent: 12,
    currentStock: 120,
    minimumStock: 20,
    rackNumber: "Shelf C-11",
    category: "Tablets",
    boxToStrips: 10,
    stripToTablets: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const DEFAULT_PATIENTS: Patient[] = [
  {
    id: "patient-1",
    name: "Rajesh Kumar",
    mobile: "9826012345",
    outstandingDue: 350,
    totalSpent: 1200,
    totalVisits: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  },
  {
    id: "patient-2",
    name: "Sunita Sharma",
    mobile: "9425098765",
    outstandingDue: 0,
    totalSpent: 450,
    totalVisits: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const DEFAULT_VISITS: VisitHistory[] = [
  {
    id: "visit-1",
    patientId: "patient-1",
    visitDate: new Date(Date.now() - 3600000 * 24 * 3).toISOString().split("T")[0],
    symptoms: "Viral Fever with Bodyache",
    diagnosis: "Influenza infection with body distress",
    prescriptionText: "Dolo 650mg: 1 tablet after meals (1-0-1) for 5 days\nAmoxicillin 500mg: 1 capsule twice daily (1-0-1) for 5 days",
    doctorNotes: "Take plenty of fluids and rest.",
    doctorName: "doctor@clinic.com",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const DEFAULT_CREDIT_LOGS: PatientCreditLog[] = [
  {
    id: "cl-1",
    patientId: "patient-1",
    date: new Date().toISOString(),
    type: "DEBIT",
    amount: 350,
    description: "Credit purchase of Dolo & Antibiotics",
    balanceAfter: 350,
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_BILLS: Bill[] = [
  {
    id: "bill-1",
    billNumber: "BL-99201",
    dateTime: new Date(Date.now() - 3600000 * 12).toISOString(),
    patientId: "patient-1",
    patientName: "Rajesh Kumar",
    patientMobile: "9826012345",
    items: [
      {
        medicineId: "med-1",
        name: "Paracetamol 650mg (Dolo)",
        batchNumber: "B-PAR882",
        expiryDate: "2027-08-31",
        soldUnitType: "TABLET",
        quantitySold: 10,
        lowestUnitQuantity: 10,
        pricePerUnit: 1.8,
        mrpPerUnit: 2.2,
        discountPercent: 0,
        total: 18
      }
    ],
    subtotal: 18,
    discount: 0,
    tax: 2.16,
    totalAmount: 20.16,
    paymentMode: "CASH",
    paidAmount: 20.16,
    dueAmount: 0,
    createdByDevice: "MAIN_COUNTER_POS",
    createdByUser: "pharmacist@clinic.com",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

const DEFAULT_PURCHASES: PurchaseInvoice[] = [
  {
    id: "pur-1",
    dealerId: "dealer-1",
    dealerName: "Aman Pharma Distributors",
    invoiceNumber: "INV-44029",
    purchaseDate: new Date(Date.now() - 3600000 * 48).toISOString().split("T")[0],
    items: [
      {
        medicineName: "Paracetamol 650mg (Dolo)",
        genericName: "Paracetamol 650mg",
        brand: "Dolo 650",
        company: "Micro Labs Ltd",
        category: "Tablets",
        rackNumber: "Shelf A-01",
        batchNumber: "B-PAR882",
        expiryDate: "2027-08-31",
        boxToStrips: 10,
        stripToTablets: 15,
        pack: "15 TAB",
        purchaseUnit: "BOX",
        quantity: 1,
        freeQuantity: 0,
        purchaseRate: 180,
        mrp: 330,
        sellingPrice: 270,
        gstPercent: 12,
        discountPercent: 0,
        total: 180
      }
    ],
    totalAmount: 180,
    gstAmount: 21.6,
    discountAmount: 0,
    createdByUser: "owner@clinic.com",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isDeleted: false
  }
];

export default function App() {
  // === SYSTEM & AUTH STATE ===
  const [currentUser, setCurrentUser] = useState<{ email: string; role: UserRole } | null>(null);
  const [activeDeviceId, setActiveDeviceId] = useState("device-owner");
  const [activeDeviceName, setActiveDeviceName] = useState("Samsung Galaxy S24 Ultra (Owner)");
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<"DASHBOARD" | "PATIENTS" | "BILLING" | "INVENTORY" | "PURCHASES" | "DEALER_LEDGER" | "REPORTS" | "SETTINGS">("DASHBOARD");

  // For redirects from Patient visits to billing desk
  const [patientRedirectToBilling, setPatientRedirectToBilling] = useState<Patient | null>(null);

  // === LOCAL DATABASE STATE ===
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [medicineGroups, setMedicineGroups] = useState<string[]>([
    "Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"
  ]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visitHistory, setVisitHistory] = useState<VisitHistory[]>([]);
  const [creditLogs, setCreditLogs] = useState<PatientCreditLog[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [clinicSettings, setClinicSettings] = useState({ name: "Aman Medicals & Clinic", phone: "9876543210", address: "12, Ring Road Commercial Complex, Indore (M.P)" });
  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [dealerPayments, setDealerPayments] = useState<DealerPayment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // === OFFLINE CHANGELOG QUEUES ===
  const [pendingQueue, setPendingQueue] = useState<{
    medicines: Medicine[];
    patients: Patient[];
    visitHistory: VisitHistory[];
    creditLogs: PatientCreditLog[];
    bills: Bill[];
    purchases: PurchaseInvoice[];
    dealers: Dealer[];
    dealerPayments: DealerPayment[];
  }>({
    medicines: [],
    patients: [],
    visitHistory: [],
    creditLogs: [],
    bills: [],
    purchases: [],
    dealers: [],
    dealerPayments: []
  });

  const [lastSyncTimestamp, setLastSyncTimestamp] = useState<string>(() => {
    return localStorage.getItem("aman_erp_last_sync_time") || new Date(Date.now() - 3600000).toISOString();
  });

  // === INITIALIZE DATABASE STATE ===
  useEffect(() => {
    const cachedMeds = localStorage.getItem("aman_erp_medicines");
    const cachedPatients = localStorage.getItem("aman_erp_patients");
    const cachedVisits = localStorage.getItem("aman_erp_visits");
    const cachedCreditLogs = localStorage.getItem("aman_erp_credit_logs");
    const cachedBills = localStorage.getItem("aman_erp_bills");
    const cachedPurchases = localStorage.getItem("aman_erp_purchases");
    const cachedDealers = localStorage.getItem("aman_erp_dealers");
    const cachedPayments = localStorage.getItem("aman_erp_payments");
    const cachedAudits = localStorage.getItem("aman_erp_audits");
    const cachedUser = localStorage.getItem("aman_erp_current_user");

    if (cachedMeds) setMedicines(JSON.parse(cachedMeds));
    else setMedicines(DEFAULT_MEDICINES);

    if (cachedPatients) setPatients(JSON.parse(cachedPatients));
    else setPatients(DEFAULT_PATIENTS);

    if (cachedVisits) setVisitHistory(JSON.parse(cachedVisits));
    else setVisitHistory(DEFAULT_VISITS);

    if (cachedCreditLogs) setCreditLogs(JSON.parse(cachedCreditLogs));
    else setCreditLogs(DEFAULT_CREDIT_LOGS);

    if (cachedBills) setBills(JSON.parse(cachedBills));
    else setBills(DEFAULT_BILLS);

    if (cachedPurchases) setPurchases(JSON.parse(cachedPurchases));
    else setPurchases(DEFAULT_PURCHASES);

    if (cachedDealers) setDealers(JSON.parse(cachedDealers));
    else setDealers(DEFAULT_DEALERS);

    if (cachedPayments) setDealerPayments(JSON.parse(cachedPayments));
    else setDealerPayments([]);

    if (cachedAudits) setAuditLogs(JSON.parse(cachedAudits));
    else {
      setAuditLogs([
        {
          id: "audit-1",
          timestamp: new Date().toISOString(),
          device: activeDeviceName,
          user: "system@aman-clinic.com",
          action: "INITIAL_SEED",
          details: "Initialized local offline database with seeds"
        }
      ]);
    }

    if (cachedUser) {
      const parsedUser = JSON.parse(cachedUser);
      setCurrentUser(parsedUser);
      // Align active device with logged user for realistic demo
      const matchedDevice = SIMULATED_DEVICES.find(d => d.email === parsedUser.email);
      if (matchedDevice) {
        setActiveDeviceId(matchedDevice.id);
        setActiveDeviceName(matchedDevice.name);
      }
    }
  }, []);

  // === PERSIST TO LOCAL STORAGE ===
  useEffect(() => {
    if (medicines.length > 0) localStorage.setItem("aman_erp_medicines", JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    if (patients.length > 0) localStorage.setItem("aman_erp_patients", JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    if (visitHistory.length > 0) localStorage.setItem("aman_erp_visits", JSON.stringify(visitHistory));
  }, [visitHistory]);

  useEffect(() => {
    if (creditLogs.length > 0) localStorage.setItem("aman_erp_credit_logs", JSON.stringify(creditLogs));
  }, [creditLogs]);

  useEffect(() => {
    if (bills.length > 0) localStorage.setItem("aman_erp_bills", JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    if (purchases.length > 0) localStorage.setItem("aman_erp_purchases", JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    if (dealers.length > 0) localStorage.setItem("aman_erp_dealers", JSON.stringify(dealers));
  }, [dealers]);

  useEffect(() => {
    if (dealerPayments.length > 0) localStorage.setItem("aman_erp_payments", JSON.stringify(dealerPayments));
  }, [dealerPayments]);

  useEffect(() => {
    if (auditLogs.length > 0) localStorage.setItem("aman_erp_audits", JSON.stringify(auditLogs));
  }, [auditLogs]);

  // === HELPER: LOG AUDIT ===
  const logAudit = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: "audit-" + Date.now(),
      timestamp: new Date().toISOString(),
      device: activeDeviceName,
      user: currentUser?.email || "anonymous",
      action,
      details
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // === AUTH HANDLERS ===
  const handleLogin = (user: { email: string; role: UserRole }) => {
    setCurrentUser(user);
    localStorage.setItem("aman_erp_current_user", JSON.stringify(user));
    logAudit("LOGIN", `User signed in with role: ${user.role}`);
    
    if (user.role === UserRole.DOCTOR) {
      setActiveTab("PATIENTS");
    } else if (user.role === UserRole.CASHIER) {
      setActiveTab("BILLING");
    } else {
      setActiveTab("DASHBOARD");
    }
  };

  const handleLogout = () => {
    logAudit("LOGOUT", `User signed out`);
    setCurrentUser(null);
    localStorage.removeItem("aman_erp_current_user");
  };

  // === DATABASE ACTIONS (OFFLINE-FIRST QUEUEING) ===

  // 1. Medicines

  const handleUpdateMedicine = (id: string, updatedData: Partial<Medicine>) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, medicines: [...pq.medicines, updated] }));
          logAudit("UPDATE_MEDICINE", `Updated medicine: ${updated.name}`);
          return updated;
        }
        return m;
      })
    );
  };

  const handleAddMedicine = (medData: Omit<Medicine, "id" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newMed: Medicine = {
      ...medData,
      id: "med-" + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    setMedicines((prev) => [...prev, newMed]);
    setPendingQueue((prev) => ({ ...prev, medicines: [...prev.medicines, newMed] }));
    logAudit("ADD_MEDICINE", `Added catalogue medicine: ${newMed.name} (Batch: ${newMed.batchNumber})`);
  };

  const handleUpdateMedicineStock = (id: string, newStock: number) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, currentStock: newStock, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({
            ...pq,
            medicines: [...pq.medicines.filter((x) => x.id !== id), updated]
          }));
          return updated;
        }
        return m;
      })
    );
    logAudit("UPDATE_STOCK", `Modified medicine ${id} stock level to ${newStock}`);
  };

  const handleDeleteMedicine = (id: string) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, isDeleted: true, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({
            ...pq,
            medicines: [...pq.medicines.filter((x) => x.id !== id), updated]
          }));
          return updated;
        }
        return m;
      })
    );
    logAudit("DELETE_MEDICINE", `Archived medicine ${id}`);
  };

  const handleInstantCreateMedicine = (medicineData: Omit<Medicine, "id" | "currentStock" | "createdAt" | "updatedAt" | "isDeleted"> & { initialStock: number }) => {
    handleAddMedicine({
      ...medicineData,
      currentStock: medicineData.initialStock
    });
  };

  // 2. Patients & Clinical Visits
  const handleAddPatient = (patientData: Omit<Patient, "id" | "outstandingDue" | "totalSpent" | "totalVisits" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newPatient: Patient = {
      ...patientData,
      id: "patient-" + Date.now(),
      outstandingDue: 0,
      totalSpent: 0,
      totalVisits: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    setPatients((prev) => [...prev, newPatient]);
    setPendingQueue((prev) => ({ ...prev, patients: [...prev.patients, newPatient] }));
    logAudit("ADD_PATIENT", `Registered patient profile: ${newPatient.name}`);
  };

  const handleUpdatePatient = (id: string, updatedData: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, patients: [...pq.patients, updated] }));
          logAudit("UPDATE_PATIENT", `Updated patient profile: ${updated.name}`);
          return updated;
        }
        return p;
      })
    );
  };

  const handleUpdateVisit = (id: string, updatedData: Partial<VisitHistory>) => {
    setVisitHistory((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const updated = { ...v, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, visitHistory: [...pq.visitHistory, updated] }));
          logAudit("UPDATE_VISIT", `Updated visit: ${id}`);
          return updated;
        }
        return v;
      })
    );
  };
  
  const handleUpdateBill = (id: string, updatedData: Partial<Bill>) => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const updated = { ...b, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, bills: [...pq.bills, updated] }));
          logAudit("UPDATE_BILL", `Updated bill: ${updated.billNumber}`);
          return updated;
        }
        return b;
      })
    );
  };

  const handleUpdatePurchaseInvoice = (id: string, updatedData: Partial<PurchaseInvoice>) => {
    setPurchases((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, purchases: [...pq.purchases, updated] }));
          logAudit("UPDATE_PURCHASE", `Updated purchase invoice: ${updated.invoiceNumber}`);
          return updated;
        }
        return p;
      })
    );
  };

  const handleAddClinicalVisit = (visitData: Omit<VisitHistory, "id" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newVisit: VisitHistory = {
      ...visitData,
      id: "visit-" + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    setVisitHistory((prev) => [newVisit, ...prev]);
    setPendingQueue((prev) => ({ ...prev, visitHistory: [...prev.visitHistory, newVisit] }));

    // Increment visit counts
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === visitData.patientId) {
          return {
            ...p,
            totalVisits: p.totalVisits + 1,
            updatedAt: new Date().toISOString()
          };
        }
        return p;
      })
    );

    logAudit("ADD_CLINICAL_VISIT", `Recorded diagnoses clinical checkup visit for patient ${visitData.patientId}`);
  };

  const handleRecordPatientPayment = (patientId: string, amount: number, note: string) => {
    const newLog: PatientCreditLog = {
      id: "cl-" + Date.now(),
      patientId,
      date: new Date().toISOString(),
      type: "CREDIT",
      amount,
      description: note || "Due partial payment received",
      balanceAfter: 0, // calculated relative
      createdAt: new Date().toISOString()
    };

    setCreditLogs((prev) => [newLog, ...prev]);
    setPendingQueue((prev) => ({ ...prev, creditLogs: [...prev.creditLogs, newLog] }));

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          const updated = {
            ...p,
            outstandingDue: Math.max(0, p.outstandingDue - amount),
            updatedAt: new Date().toISOString()
          };
          newLog.balanceAfter = updated.outstandingDue;
          return updated;
        }
        return p;
      })
    );

    logAudit("PATIENT_PAYMENT", `Received patient repayment of ₹${amount} for patient ${patientId}`);
  };

  const handleAddPatientCreditDue = (patientId: string, amount: number) => {
    const newLog: PatientCreditLog = {
      id: "cl-" + Date.now(),
      patientId,
      date: new Date().toISOString(),
      type: "DEBIT",
      amount,
      description: "Credit sale posted from POS Billing",
      balanceAfter: 0,
      createdAt: new Date().toISOString()
    };

    setCreditLogs((prev) => [newLog, ...prev]);
    setPendingQueue((prev) => ({ ...prev, creditLogs: [...prev.creditLogs, newLog] }));

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          const updated = {
            ...p,
            outstandingDue: p.outstandingDue + amount,
            updatedAt: new Date().toISOString()
          };
          newLog.balanceAfter = updated.outstandingDue;
          return updated;
        }
        return p;
      })
    );
  };

  // 3. Billing & Transactions
  const handleAddBill = (billData: Omit<Bill, "id" | "billNumber" | "dateTime" | "createdByDevice" | "createdByUser" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newBill: Bill = {
      ...billData,
      id: "bill-" + Date.now(),
      billNumber: "BL-" + Math.floor(100000 + Math.random() * 900000),
      dateTime: new Date().toISOString(),
      createdByDevice: activeDeviceName,
      createdByUser: currentUser?.email || "anonymous",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    // Auto reduce stocks inside medicine state instantly
    newBill.items.forEach((item) => {
      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id === item.medicineId) {
            return {
              ...m,
              currentStock: Math.max(0, m.currentStock - item.lowestUnitQuantity),
              updatedAt: new Date().toISOString()
            };
          }
          return m;
        })
      );
    });

    // If payment is CREDIT mode, log onto patient ledger outstanding profile
    if (newBill.paymentMode === "CREDIT" && newBill.patientId) {
      handleAddPatientCreditDue(newBill.patientId, newBill.dueAmount);
    }

    // Increment overall spent metrics on patient if profile exists
    if (newBill.patientId) {
      setPatients((prev) =>
        prev.map((p) => {
          if (p.id === newBill.patientId) {
            return {
              ...p,
              totalSpent: p.totalSpent + newBill.totalAmount,
              updatedAt: new Date().toISOString()
            };
          }
          return p;
        })
      );
    }

    setBills((prev) => [newBill, ...prev]);
    setPendingQueue((prev) => ({ ...prev, bills: [...prev.bills, newBill] }));
    logAudit("POS_BILL", `Posted checkout invoice ${newBill.billNumber} for ₹${newBill.totalAmount}`);
  };

  // 4. Purchases Invoices
  const handleAddPurchaseInvoice = (invoiceData: Omit<PurchaseInvoice, "id" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newInvoice: PurchaseInvoice = {
      ...invoiceData,
      id: "pur-" + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    // Auto adjust stock catalogue quantities including free quantities!
    newInvoice.items.forEach((item) => {
      const foundIdx = medicines.findIndex((m) => m.name === item.medicineName && m.batchNumber === item.batchNumber);

      let calculatedMultiplier = item.boxToStrips * item.stripToTablets;
      if (item.purchaseUnit === "STRIP") calculatedMultiplier = item.stripToTablets;
      if (item.purchaseUnit === "TABLET") calculatedMultiplier = 1;

      const totalQuantityAdded = (item.quantity + (item.freeQuantity || 0)) * calculatedMultiplier;

      if (foundIdx >= 0) {
        setMedicines((prev) =>
          prev.map((m, idx) => {
            if (idx === foundIdx) {
              return {
                ...m,
                currentStock: m.currentStock + totalQuantityAdded,
                purchasePrice: item.purchaseRate / calculatedMultiplier,
                mrp: item.mrp / calculatedMultiplier,
                sellingPrice: item.sellingPrice / calculatedMultiplier,
                gstPercent: item.gstPercent || 0,
                updatedAt: new Date().toISOString()
              };
            }
            return m;
          })
        );
      } else {
        const newMed: Medicine = {
          id: "med-" + Date.now() + Math.random().toString().slice(-3),
          name: item.medicineName,
          genericName: item.genericName || item.medicineName,
          brand: item.brand || item.medicineName,
          company: item.company || "Generic Supplier",
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate,
          purchasePrice: item.purchaseRate / calculatedMultiplier,
          mrp: item.mrp / calculatedMultiplier,
          sellingPrice: item.sellingPrice / calculatedMultiplier,
          gstPercent: item.gstPercent || 0,
          currentStock: totalQuantityAdded,
          minimumStock: 15,
          rackNumber: item.rackNumber || "Shelf A-01",
          category: item.category,
          boxToStrips: item.boxToStrips,
          stripToTablets: item.stripToTablets,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDeleted: false
        };
        setMedicines((prev) => [...prev, newMed]);
      }
    });

    setDealers((prev) =>
      prev.map((d) => {
        if (d.id === newInvoice.dealerId) {
          return {
            ...d,
            totalPurchase: d.totalPurchase + newInvoice.totalAmount,
            remainingBalance: d.remainingBalance + newInvoice.totalAmount,
            updatedAt: new Date().toISOString()
          };
        }
        return d;
      })
    );

    setPurchases((prev) => [newInvoice, ...prev]);
    setPendingQueue((prev) => ({ ...prev, purchases: [...prev.purchases, newInvoice] }));
    logAudit("PURCHASE_BILL", `Imported procurement invoice ${newInvoice.invoiceNumber} for ₹${newInvoice.totalAmount}`);
  };

  // 5. Dealer Directory & Repayment ledgers
  const handleAddDealer = (dealerData: Omit<Dealer, "id" | "totalPurchase" | "paidAmount" | "remainingBalance" | "createdAt" | "updatedAt" | "isDeleted">) => {
    const newDealer: Dealer = {
      ...dealerData,
      id: "dealer-" + Date.now(),
      totalPurchase: 0,
      paidAmount: 0,
      remainingBalance: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    setDealers((prev) => [...prev, newDealer]);
    setPendingQueue((prev) => ({ ...prev, dealers: [...prev.dealers, newDealer] }));
    logAudit("ADD_DEALER", `Registered distributor: ${newDealer.name}`);
  };

  const handleRecordDealerPayment = (dealerId: string, amount: number, paymentMode: string, reference: string) => {
    const newPay: DealerPayment = {
      id: "pay-" + Date.now(),
      dealerId,
      amount,
      date: new Date().toISOString(),
      paymentMode,
      reference,
      createdAt: new Date().toISOString()
    };

    setDealers((prev) =>
      prev.map((d) => {
        if (d.id === dealerId) {
          return {
            ...d,
            paidAmount: d.paidAmount + amount,
            remainingBalance: Math.max(0, d.remainingBalance - amount),
            updatedAt: new Date().toISOString()
          };
        }
        return d;
      })
    );

    setDealerPayments((prev) => [newPay, ...prev]);
    setPendingQueue((prev) => ({ ...prev, dealerPayments: [...prev.dealerPayments, newPay] }));
    logAudit("REPAY_DEALER", `Posted settlement check of ₹${amount} for dealer ${dealerId}`);
  };

  // === RESTORE BACKUP PAYLOAD ===
  const handleRestoreDatabase = (jsonContent: string) => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (parsed.medicines) setMedicines(parsed.medicines);
      if (parsed.patients) setPatients(parsed.patients);
      if (parsed.visitHistory) setVisitHistory(parsed.visitHistory);
      if (parsed.creditLogs) setCreditLogs(parsed.creditLogs);
      if (parsed.bills) setBills(parsed.bills);
      if (parsed.purchases) setPurchases(parsed.purchases);
      if (parsed.dealers) setDealers(parsed.dealers);
      if (parsed.payments) setDealerPayments(parsed.payments);
      
      logAudit("RESTORE", `Restored offline databases from manual backup payload`);
    } catch (err) {
      throw new Error("Invalid database schema in backup file!");
    }
  };

  const getBackupPayload = () => {
    return JSON.stringify({
      medicines,
      patients,
      visitHistory,
      creditLogs,
      bills,
      purchases,
      dealers,
      payments: dealerPayments
    }, null, 2);
  };

  // === OFFLINE AUTO-SYNCHRONIZATION MECHANISM ===
  const handleSynchronizeOfflineCache = async () => {
    if (!isOnline) {
      alert("Device is offline! Please enable internet simulation to sync.");
      return;
    }
    setIsSyncing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceName: activeDeviceName,
          lastSyncTimestamp,
          pendingLocalChanges: pendingQueue
        })
      });

      const result = await response.json();
      if (result.success) {
        if (result.pulledState) {
          const { medicines: sMeds, patients: sPatients, bills: sBills, purchases: sPurchases, dealers: sDealers } = result.pulledState;

          if (sMeds && sMeds.length > 0) setMedicines(sMeds);
          if (sPatients && sPatients.length > 0) setPatients(sPatients);
          if (sBills && sBills.length > 0) setBills(sBills);
          if (sPurchases && sPurchases.length > 0) setPurchases(sPurchases);
          if (sDealers && sDealers.length > 0) setDealers(sDealers);
        }

        setPendingQueue({
          medicines: [],
          patients: [],
          visitHistory: [],
          creditLogs: [],
          bills: [],
          purchases: [],
          dealers: [],
          dealerPayments: []
        });

        const nowSync = new Date().toISOString();
        setLastSyncTimestamp(nowSync);
        localStorage.setItem("aman_erp_last_sync_time", nowSync);
        
        logAudit("SYNC", `Synchronized local change-vector queues with central backend database`);
        alert("Automatic Cloud Sync Completed! Offline conflict loops resolved.");
      } else {
        alert(`Sync error: ${result.message}`);
      }
    } catch (err: any) {
      alert(`Network connection timed out: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!currentUser) {
    return <PINLock onUnlock={(role, email) => handleLogin({ email, role })} />;
  }

  const isOwner = currentUser.role === UserRole.OWNER;
  const isDoc = currentUser.role === UserRole.DOCTOR;
  const isPharma = currentUser.role === UserRole.PHARMACIST;
  const isEmp = currentUser.role === UserRole.CASHIER;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans" id="erp-workspace">
      
      {/* 1. COMPACT APPLICATION BRAND HEADER BAR */}
      <header className="bg-slate-900 text-slate-100 px-6 py-4 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Activity className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight uppercase">{clinicSettings.name} ERP</h1>
            <p className="text-[10px] text-slate-400 font-medium font-mono">Offline-First Cloud Sync Network</p>
          </div>
        </div>

        {/* Sync telemetry, system mode & user details */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="font-semibold text-slate-200">Logged: {currentUser.email}</span>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">{currentUser.role} PRIVILEGES</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700/60 font-mono text-[10px]">
            <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500 animate-ping" : "bg-rose-500"}`} />
            <span className="text-slate-300 font-bold">{isOnline ? "ONLINE" : "OFFLINE"}</span>
          </div>

          <button
            onClick={handleLogout}
            title="Log out from system"
            className="p-2 bg-slate-800 hover:bg-slate-700 hover:text-rose-400 text-slate-400 rounded-xl transition border border-slate-700/60"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. THREE-PANEL CORE CONTAINER (Navigation + Display workspace + Device telemetry simulator) */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 p-5 max-w-full">
        
        {/* Workspace navigation sidebar: adapts to logged role permissions */}
        <aside className="xl:col-span-2 space-y-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-1.5 text-xs">
            <span className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wider block mb-2 px-1">Navigation</span>
            
            {/* Dashboard: Owner only */}
            {isOwner && (
              <button
                onClick={() => setActiveTab("DASHBOARD")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "DASHBOARD"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
            )}

            {/* Patients: Doctor or Owner */}
            {(isDoc || isOwner) && (
              <button
                onClick={() => setActiveTab("PATIENTS")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "PATIENTS"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Clinical Visits</span>
              </button>
            )}

            {/* Billing desk: Pharmacist, Cashier/Employee or Owner */}
            {(isPharma || isEmp || isOwner) && (
              <button
                onClick={() => setActiveTab("BILLING")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "BILLING"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>POS Billing Desk</span>
              </button>
            )}

            {/* Inventory: Pharmacist or Owner */}
            {(isPharma || isOwner) && (
              <button
                onClick={() => setActiveTab("INVENTORY")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "INVENTORY"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Medicine Catalogue</span>
              </button>
            )}

            {/* Purchases: Pharmacist or Owner */}
            {(isPharma || isOwner) && (
              <button
                onClick={() => setActiveTab("PURCHASES")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "PURCHASES"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <RefreshCw className="w-4 h-4" />
                <span>Procurements</span>
              </button>
            )}

            {/* Dealer Balance Books: Owner only */}
            {isOwner && (
              <button
                onClick={() => setActiveTab("DEALER_LEDGER")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "DEALER_LEDGER"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Dealer Ledgers</span>
              </button>
            )}

            {/* Reports analysis: Owner only */}
            {isOwner && (
              <button
                onClick={() => setActiveTab("REPORTS")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "REPORTS"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Profit Reports</span>
              </button>
            )}

            {/* Settings backups: Owner only */}
            {isOwner && (
              <button
                onClick={() => setActiveTab("SETTINGS")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold transition-all ${
                  activeTab === "SETTINGS"
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                    : "bg-slate-800 border border-slate-700 hover:border-indigo-500 text-slate-300 transition-all"
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Backups & Settings</span>
              </button>
            )}
          </div>
        </aside>

        {/* Dynamic Display Workspace Panel */}
        <main className="xl:col-span-7 space-y-6">
          
          {activeTab === "DASHBOARD" && isOwner && (
            <Dashboard
              bills={bills}
              medicines={medicines}
              patients={patients}
              dealers={dealers}
              onNavigateToSection={(sec) => setActiveTab(sec as any)}
              onGenerateOrderList={() => {
                setActiveTab("INVENTORY");
              }}
            />
          )}

          {activeTab === "PATIENTS" && (isDoc || isOwner) && (
            <PatientManagement
              patients={patients}
              visitHistory={visitHistory}
              creditLogs={creditLogs}
              bills={bills}
              userRole={currentUser.role}
              userEmail={currentUser.email}
              onAddPatient={handleAddPatient}
              onUpdatePatient={handleUpdatePatient}
              onUpdateVisit={handleUpdateVisit}
              onUpdateBill={handleUpdateBill}
              onAddVisit={handleAddClinicalVisit}
              onRecordPayment={handleRecordPatientPayment}
              onTriggerGenerateBill={(pat) => {
                setPatientRedirectToBilling(pat);
                setActiveTab("BILLING");
              }}
            />
          )}

          {activeTab === "BILLING" && (isPharma || isEmp || isOwner) && (
            <BillingSystem
              medicineGroups={medicineGroups}
              medicines={medicines}
              patients={patients}
              bills={bills}
              activePatientFromRedirect={patientRedirectToBilling}
              onClearRedirect={() => setPatientRedirectToBilling(null)}
              onAddBill={handleAddBill}
              onInstantCreateMedicine={handleInstantCreateMedicine}
              activeDeviceName={activeDeviceName}
              activeUserEmail={currentUser.email}
            />
          )}

          {activeTab === "INVENTORY" && (isPharma || isOwner) && (
            <InventoryPharmacy
              medicineGroups={medicineGroups}
              onUpdateMedicineGroups={setMedicineGroups}
              medicines={medicines}
              onAddMedicine={handleAddMedicine}
              onUpdateMedicine={handleUpdateMedicine}
              onUpdateStock={handleUpdateMedicineStock}
              onDeleteMedicine={handleDeleteMedicine}
            />
          )}

          {activeTab === "PURCHASES" && (isPharma || isOwner) && (
            <PurchaseModule
              medicineGroups={medicineGroups}
              dealers={dealers}
              medicines={medicines}
              onAddPurchaseInvoice={handleAddPurchaseInvoice}
              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}
            />
          )}

          {activeTab === "DEALER_LEDGER" && isOwner && (
            <DealerLedger
              dealers={dealers}
              payments={dealerPayments}
              onAddDealer={handleAddDealer}
              onRecordDealerPayment={handleRecordDealerPayment}
            />
          )}

          {activeTab === "REPORTS" && isOwner && (
            <ReportsModule
              medicineGroups={medicineGroups}
              bills={bills}
              medicines={medicines}
              purchases={purchases}
              onUpdateBill={handleUpdateBill}
              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}
              onUpdateMedicine={handleUpdateMedicine}
            />
          )}

          {activeTab === "SETTINGS" && isOwner && (
                      <SettingsBackup
              clinicSettings={clinicSettings}
              onUpdateClinicSettings={setClinicSettings}
              onRestoreBackup={handleRestoreDatabase}
              getBackupPayload={getBackupPayload}
            />
          )}
        </main>

        {/* Rightmost Panel: Live Device Telemetry & Sync simulator */}
        <aside className="xl:col-span-3 space-y-4">
          <DeviceSimulator
            activeDeviceId={activeDeviceId}
            isOnline={isOnline}
            isSyncing={isSyncing}
            pendingQueueCount={
              pendingQueue.medicines.length +
              pendingQueue.patients.length +
              pendingQueue.visitHistory.length +
              pendingQueue.creditLogs.length +
              pendingQueue.bills.length +
              pendingQueue.purchases.length +
              pendingQueue.dealers.length +
              pendingQueue.dealerPayments.length
            }
            lastSyncTime={lastSyncTimestamp}
            onDeviceChange={(deviceId) => {
              setActiveDeviceId(deviceId);
              const dev = SIMULATED_DEVICES.find((d) => d.id === deviceId);
              if (dev) {
                setActiveDeviceName(dev.name);
                setCurrentUser({ email: dev.email, role: dev.role });
                logAudit("DEVICE_SWITCH", `Switched live android handset emulation to ${dev.name}`);
              }
            }}
            onToggleConnection={() => {
              setIsOnline(!isOnline);
              logAudit("CONNECTION_TOGGLE", `Simulated network status flipped to ${!isOnline ? "ONLINE" : "OFFLINE"}`);
            }}
            onForceSync={handleSynchronizeOfflineCache}
            syncStatusLogs={auditLogs.map((l) => `${new Date(l.timestamp).toLocaleTimeString()}: [${l.device.split(" ")[0]}] ${l.action} - ${l.details}`)}
            onlineDevicesFromServer={[]}
          />
        </aside>

      </div>
    </div>
  );
}
