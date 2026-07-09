/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Patient, VisitHistory, PatientCreditLog, Bill, UserRole } from "../types";
import { Search, UserPlus, Phone, Calendar, User, DollarSign, History, PlusCircle, CreditCard, ChevronRight, CheckCircle2, Clipboard, Edit3 } from "lucide-react";

interface PatientManagementProps {
  patients: Patient[];
  visitHistory: VisitHistory[];
  creditLogs: PatientCreditLog[];
  bills: Bill[];
  userRole: UserRole;
  userEmail: string;
  onAddPatient: (patientData: Omit<Patient, "id" | "outstandingDue" | "totalSpent" | "totalVisits" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onAddVisit: (visitData: Omit<VisitHistory, "id" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onRecordPayment: (patientId: string, amount: number, note: string) => void;
  onTriggerGenerateBill: (patient: Patient) => void;
  onUpdatePatient?: (id: string, updatedData: Partial<Patient>) => void;
  onUpdateVisit?: (id: string, updatedData: Partial<VisitHistory>) => void;
  onUpdateBill?: (id: string, updatedData: Partial<Bill>) => void;
}

export default function PatientManagement({
  patients,
  visitHistory,
  creditLogs,
  bills,
  userRole,
  userEmail,
  onAddPatient,
  onAddVisit,
  onRecordPayment,
  onTriggerGenerateBill,
  onUpdatePatient,
  onUpdateVisit,
  onUpdateBill
}: PatientManagementProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePatientId, setActivePatientId] = useState<string | null>(null);

  // Modals / Inputs
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: "", mobile: "" });

  const [showAddVisit, setShowAddVisit] = useState(false);
  const [newVisit, setNewVisit] = useState({ symptoms: "", diagnosis: "", prescriptionText: "", doctorNotes: "" });

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("Outstanding due repayment");

  const [showEditPatient, setShowEditPatient] = useState(false);
  const [editingPatient, setEditingPatient] = useState({});

  const [showEditVisit, setShowEditVisit] = useState(false);
  const [editingVisit, setEditingVisit] = useState({});


  // Filtering list
  const activePatients = patients.filter((p) => !p.isDeleted);
  const filteredPatients = activePatients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mobile.includes(searchQuery)
  );

  const selectedPatient = patients.find((p) => p.id === activePatientId);

  // Sub-metrics for selected patient
  const patientVisits = visitHistory.filter((v) => !v.isDeleted && v.patientId === activePatientId);
  const patientLogs = creditLogs.filter((cl) => cl.patientId === activePatientId);
  const patientBills = bills.filter((b) => !b.isDeleted && b.patientId === activePatientId);

  const handlePatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.name.trim() || !newPatient.mobile.trim()) return;
    onAddPatient(newPatient);
    setNewPatient({ name: "", mobile: "" });
    setShowAddPatient(false);
  };

  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    onAddVisit({
      patientId: selectedPatient.id,
      visitDate: new Date().toISOString().split("T")[0],
      symptoms: newVisit.symptoms,
      diagnosis: newVisit.diagnosis,
      prescriptionText: newVisit.prescriptionText,
      doctorNotes: newVisit.doctorNotes,
      doctorName: userEmail
    });
    setNewVisit({ symptoms: "", diagnosis: "", prescriptionText: "", doctorNotes: "" });
    setShowAddVisit(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !paymentAmount) return;
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) return;
    onRecordPayment(selectedPatient.id, amount, paymentNote);
    setPaymentAmount("");
    setPaymentNote("Outstanding due repayment");
    setShowPaymentModal(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="patient-management-view">
      {/* LEFT PANEL: Directory Search */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[650px]">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-white text-sm">Patients Directory</h4>
          <button
            onClick={() => setShowAddPatient(true)}
            className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Patient</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3.5">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Patient Name or Mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Patients list */}
        <div className="overflow-y-auto flex-1 space-y-2 pr-1">
          {filteredPatients.length === 0 ? (
            <div className="text-center text-slate-500 py-16 text-xs font-medium">No patients found. Create one.</div>
          ) : (
            filteredPatients.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePatientId(p.id);
                  setShowAddVisit(false);
                  setShowPaymentModal(false);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs transition-all duration-150 flex justify-between items-center ${
                  activePatientId === p.id
                    ? "border-indigo-500 bg-indigo-500/20 text-white shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                    : "border-slate-700 hover:border-slate-600 text-slate-300 bg-slate-800/50"
                }`}
              >
                <div>
                  <div className={`font-bold text-[13px] ${activePatientId === p.id ? 'text-white' : 'text-slate-200'}`}>{p.name}</div>
                  <div className="text-slate-400 text-[10px] mt-1 flex items-center gap-1 font-mono">
                    <Phone className="w-2.5 h-2.5" /> {p.mobile}
                  </div>
                </div>
                <div className="text-right">
                  {p.outstandingDue > 0 ? (
                    <span className="text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/20">
                      Due: ₹{p.outstandingDue}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Cleared
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-500 inline ml-1.5 align-middle" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Clinical Profile / Visits Log */}
      <div className="lg:col-span-8 bg-slate-900 p-6 rounded-2xl border border-slate-800 min-h-[650px] overflow-y-auto">
        {!selectedPatient ? (
          <div className="flex flex-col items-center justify-center py-36 text-center text-slate-500 h-full">
            <User className="w-16 h-16 text-slate-700 mb-2.5" />
            <h5 className="font-bold text-slate-300 text-sm">No Patient Selected</h5>
            <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
              Select a patient from the directory on the left to review visited history, prescription drafts, and due collections.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header profile info */}
            <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <User className="text-indigo-400 w-5 h-5 shrink-0" /> {selectedPatient.name}
                  <button onClick={() => { setEditingPatient(selectedPatient); setShowEditPatient(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4" /></button>
                </h3>
                <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-mono text-[11px]"><Phone className="w-3.5 h-3.5" /> {selectedPatient.mobile}</span>
                  <span className="text-slate-600">|</span>
                  <span>ID: <strong className="font-mono text-slate-300">{selectedPatient.id.substring(0, 8)}...</strong></span>
                </div>
              </div>

              {/* Patient due status & generate bill button */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const message = `Hello ${selectedPatient.name},\n\nHope you are doing well. This is a greeting from our clinic/pharmacy. Please let us know if you need any assistance!\n\nBest Regards.`;
                    window.open(`https://wa.me/91${selectedPatient.mobile}?text=${encodeURIComponent(message)}`, "_blank");
                  }}
                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-xs font-bold transition shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4" />
                  <span>Send Greeting</span>
                </button>
                <button
                  onClick={() => onTriggerGenerateBill(selectedPatient)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-[0_0_15px_rgba(79,70,229,0.3)] flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Generate POS Bill</span>
                </button>
                {userRole !== UserRole.CASHIER && (
                  <button
                    onClick={() => setShowAddVisit(true)}
                    className="px-3.5 py-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-xl text-xs font-bold border border-emerald-500/20 transition flex items-center gap-1.5"
                  >
                    <Clipboard className="w-4 h-4" />
                    <span>Record Clinical Visit</span>
                  </button>
                )}
              </div>
            </div>

            {/* Credit Ledger Summary Cards */}
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Accounts Ledger & Due (Udhar)</h5>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Outstanding Balance</span>
                  <span className={`text-base font-extrabold block font-mono ${selectedPatient.outstandingDue > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                    ₹{selectedPatient.outstandingDue}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Total Bill Purchases</span>
                  <span className="text-base font-extrabold text-white block font-mono">
                    ₹{selectedPatient.totalSpent}
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-medium">Total Visits logged</span>
                  <span className="text-base font-extrabold text-white block font-mono">
                    {selectedPatient.totalVisits} visits
                  </span>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <span className="text-[10px] text-slate-400 block font-medium">Due Collection Action</span>
                  {selectedPatient.outstandingDue > 0 ? (
                    <button
                      onClick={() => setShowPaymentModal(true)}
                      className="mt-1 text-[11px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2 py-1 rounded text-center transition shadow-sm"
                    >
                      Clear / Pay Later
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-bold mt-1 flex items-center gap-0.5"><CheckCircle2 className="w-3.5 h-3.5 inline" /> No outstanding</span>
                  )}
                </div>
              </div>
            </div>

            {/* CLINICAL VISIT HISTORY TAB */}
            <div className="space-y-4">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-400" /> Clinical Visits History
              </h4>

              {patientVisits.length === 0 ? (
                <div className="text-center py-10 bg-slate-800/30 rounded-xl border border-dashed border-slate-700 text-xs text-slate-500">
                  No visits recorded for this patient yet. Use the Record Visit form to add diagnosis details.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {patientVisits.map((visit) => (
                    <div key={visit.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm hover:border-slate-700 transition duration-200 space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-800 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {new Date(visit.visitDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Dr: <strong className="text-slate-200">{visit.doctorName}</strong></span>
                        <button onClick={() => { setEditingVisit(visit); setShowEditVisit(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4" /></button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <strong className="text-slate-300 block mb-0.5">Symptoms & Complaints:</strong>
                          <p className="text-slate-400 bg-slate-800/50 p-2 rounded italic text-[11px]">{visit.symptoms || "None registered"}</p>
                        </div>
                        <div>
                          <strong className="text-slate-300 block mb-0.5">Clinical Diagnosis:</strong>
                          <p className="text-indigo-300 bg-indigo-500/10 p-2 rounded text-[11px] font-semibold">{visit.diagnosis || "No diagnosis logged"}</p>
                        </div>
                      </div>

                      <div className="text-xs">
                        <strong className="text-slate-300 block mb-0.5">Prescribed Medicines:</strong>
                        <p className="text-emerald-300 bg-emerald-500/10 p-2.5 rounded border border-emerald-500/20 text-[11px] font-mono leading-relaxed whitespace-pre-line">
                          {visit.prescriptionText || "No prescriptions defined"}
                        </p>
                      </div>

                      {visit.doctorNotes && (
                        <div className="text-xs bg-amber-500/10 p-2.5 rounded text-[11px] text-amber-200/80">
                          <span className="font-semibold text-amber-300">Internal Doctor Notes: </span>
                          {visit.doctorNotes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BILLING HISTORY */}
            <div className="space-y-3">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                <Clipboard className="w-4 h-4 text-emerald-400" /> Billing & Purchase History
              </h4>
              <div className="space-y-3.5">
                {patientBills.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono bg-slate-800/30 rounded-xl border border-slate-700">No bills recorded for this patient</div>
                ) : (
                  patientBills.map((bill) => (
                    <div key={bill.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm space-y-2 text-xs">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
                        <div>
                          <span className="text-slate-300 font-bold">{bill.billNumber}</span>
                          <span className="text-slate-500 block text-[10px]">{new Date(bill.dateTime).toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-emerald-400">Total: ₹{bill.totalAmount.toFixed(2)}</span>
                          <span className="text-slate-400 block text-[10px]">Due: ₹{bill.dueAmount.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="grid grid-cols-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          <div className="col-span-2">Item</div>
                          <div className="text-right">Qty</div>
                          <div className="text-right">Rate & Total</div>
                        </div>
                        {bill.items.map((item, idx) => (
                          <div key={idx} className="grid grid-cols-4 text-[11px] text-slate-300">
                            <div className="col-span-2">{item.name}</div>
                            <div className="text-right">{item.quantitySold} {item.soldUnitType}</div>
                            <div className="text-right font-mono">
                              <span className="text-slate-500 text-[10px]">₹{(item.total / item.lowestUnitQuantity).toFixed(2)} /unit</span>
                              <br />₹{item.total.toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* PAYMENT LEDGER JOURNAL */}
            <div className="space-y-3">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-400" /> Account ledger ledger / Payments journal
              </h4>
              <div className="max-h-[160px] overflow-y-auto space-y-1.5 bg-slate-800/30 p-3 rounded-xl border border-slate-700">
                {patientLogs.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono">No financial ledgers recorded</div>
                ) : (
                  patientLogs.map((log) => (
                    <div key={log.id} className="flex justify-between items-center text-xs bg-slate-900 p-2.5 rounded border border-slate-800">
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-500 font-mono block">{new Date(log.date).toLocaleDateString()}</span>
                        <p className="text-slate-300 text-[11px] font-medium">{log.description}</p>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <span className={`font-bold ${log.type === "DEBIT" ? "text-rose-400" : "text-emerald-400"}`}>
                          {log.type === "DEBIT" ? `+ ₹${log.amount} Due` : `- ₹${log.amount} Paid`}
                        </span>
                        <span className="text-[10px] text-slate-500 block font-normal">Bal: ₹{log.balanceAfter}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: Add Patient Profile */}
      {showAddPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-700 shadow-2xl">
            <h4 className="text-base font-bold text-white mb-4">Register New Patient Profile</h4>
            <form onSubmit={handlePatientSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Patient Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter patient name"
                  value={newPatient.name}
                  onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Mobile Contact Number</label>
                <input
                  type="tel"
                  required
                  placeholder="Enter 10-digit mobile number"
                  value={newPatient.mobile}
                  onChange={(e) => setNewPatient({ ...newPatient, mobile: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors placeholder-slate-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddPatient(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Add Visit Record */}
      {showAddVisit && selectedPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-700 shadow-2xl">
            <h4 className="text-base font-bold text-white mb-2">Log Medical Diagnosis Visit</h4>
            <p className="text-xs text-slate-400 mb-4">Patient Name: <strong className="text-white font-semibold">{selectedPatient.name}</strong></p>
            
            <form onSubmit={handleVisitSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Symptoms / Patient Complaints</label>
                <textarea
                  rows={2}
                  placeholder="Fever, cough for 3 days, headaches..."
                  value={newVisit.symptoms}
                  onChange={(e) => setNewVisit({ ...newVisit, symptoms: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Diagnosis / Doctor Assessment</label>
                <input
                  type="text"
                  placeholder="Acute viral bronchitis / Mild influenza..."
                  value={newVisit.diagnosis}
                  onChange={(e) => setNewVisit({ ...newVisit, diagnosis: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Prescription Formulations & Posology</label>
                <textarea
                  rows={3}
                  placeholder="1. Tab Paracetamol 650mg -- Twice daily after food (1-0-1) for 5 days&#10;2. Syr Dextromethorphan -- 5ml thrice daily for 3 days"
                  value={newVisit.prescriptionText}
                  onChange={(e) => setNewVisit({ ...newVisit, prescriptionText: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Doctor Private Clinical Notes</label>
                <input
                  type="text"
                  placeholder="Follow-up if fever persists past 5 days"
                  value={newVisit.doctorNotes}
                  onChange={(e) => setNewVisit({ ...newVisit, doctorNotes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddVisit(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Save Visit & Prescribe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Record Repayment Collection */}
      {showPaymentModal && selectedPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-sm p-6 border border-slate-700 shadow-2xl">
            <h4 className="text-base font-bold text-white mb-1">Clear / Repay Patient Outstanding</h4>
            <p className="text-xs text-slate-400 mb-4">Patient owes a total of <strong className="text-rose-400 font-semibold font-mono">₹{selectedPatient.outstandingDue}</strong></p>

            <form onSubmit={handlePaymentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Repayment Amount (₹)</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Enter collected amount"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Ledger Transaction Note</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div className="flex gap-2 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    // Quick option: Full clear
                    setPaymentAmount(selectedPatient.outstandingDue.toString());
                    setPaymentNote("Full repayment settled in cash");
                  }}
                  className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded text-[10px] font-bold transition-colors"
                >
                  Set Full Repayment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Quick option: Partial half clear
                    setPaymentAmount((selectedPatient.outstandingDue / 2).toString());
                    setPaymentNote("Partial repayment settled");
                  }}
                  className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded text-[10px] font-bold transition-colors"
                >
                  Set Half Repayment
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Post Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Patient Profile</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdatePatient && editingPatient.id) {
                onUpdatePatient(editingPatient.id, editingPatient);
              }
              setShowEditPatient(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingPatient.name || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, name: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={editingPatient.mobile || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, mobile: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditPatient(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditVisit && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Clinical Visit</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateVisit && editingVisit.id) {
                onUpdateVisit(editingVisit.id, editingVisit);
              }
              setShowEditVisit(false);
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Symptoms</label>
                  <textarea
                    value={editingVisit.symptoms || ""}
                    onChange={(e) => setEditingVisit({ ...editingVisit, symptoms: e.target.value })}
                    className="w-full h-20 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Diagnosis</label>
                  <textarea
                    value={editingVisit.diagnosis || ""}
                    onChange={(e) => setEditingVisit({ ...editingVisit, diagnosis: e.target.value })}
                    className="w-full h-20 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Prescription Details</label>
                <textarea
                  value={editingVisit.prescriptionText || ""}
                  onChange={(e) => setEditingVisit({ ...editingVisit, prescriptionText: e.target.value })}
                  className="w-full h-24 p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditVisit(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
