/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Dealer, DealerPayment } from "../types";
import { Plus, Search, Wallet, DollarSign, Calendar, FileText, CheckCircle2, AlertCircle } from "lucide-react";

interface DealerLedgerProps {
  dealers: Dealer[];
  payments: DealerPayment[];
  onAddDealer: (dealerData: Omit<Dealer, "id" | "totalPurchase" | "paidAmount" | "remainingBalance" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onRecordDealerPayment: (dealerId: string, amount: number, paymentMode: string, reference: string) => void;
}

export default function DealerLedger({
  dealers,
  payments,
  onAddDealer,
  onRecordDealerPayment
}: DealerLedgerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDealerId, setActiveDealerId] = useState<string | null>(null);

  // Modals
  const [showAddDealer, setShowAddDealer] = useState(false);
  const [newDealer, setNewDealer] = useState({ name: "", contact: "", address: "" });

  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState("CASH");
  const [payRef, setPayRef] = useState("Monthly settling payment");

  const activeDealers = dealers.filter((d) => !d.isDeleted);
  const filteredDealers = activeDealers.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.contact.includes(searchQuery)
  );

  const selectedDealer = dealers.find((d) => d.id === activeDealerId);
  const selectedPayments = payments.filter((p) => p.dealerId === activeDealerId);

  const handleDealerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealer.name.trim() || !newDealer.contact.trim()) return;
    onAddDealer(newDealer);
    setNewDealer({ name: "", contact: "", address: "" });
    setShowAddDealer(false);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealer || !payAmount) return;
    const amount = parseFloat(payAmount);
    if (isNaN(amount) || amount <= 0) return;
    onRecordDealerPayment(selectedDealer.id, amount, payMode, payRef);
    setPayAmount("");
    setPayRef("Monthly settling payment");
    setShowPayModal(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dealer-ledger-view">
      {/* Left panel */}
      <div className="lg:col-span-4 bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-800 flex flex-col h-[600px]">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-white text-sm">Dealer Directory</h4>
          <button
            onClick={() => setShowAddDealer(true)}
            className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Supplier</span>
          </button>
        </div>

        <div className="relative mb-3.5">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search distributor name or contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="overflow-y-auto flex-1 space-y-2 pr-1">
          {filteredDealers.length === 0 ? (
            <div className="text-center py-16 text-xs text-slate-500">No dealers found</div>
          ) : (
            filteredDealers.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setActiveDealerId(d.id);
                  setShowPayModal(false);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs transition-all duration-150 flex justify-between items-center ${
                  activeDealerId === d.id
                    ? "border-indigo-500 bg-indigo-500/10 text-white shadow-[0_0_10px_rgba(79,70,229,0.1)]"
                    : "border-slate-800 hover:border-slate-700 text-slate-300 bg-slate-800/30"
                }`}
              >
                <div>
                  <div className={`font-bold text-[13px] ${activeDealerId === d.id ? "text-white" : "text-slate-200"}`}>{d.name}</div>
                  <span className="text-[10px] text-slate-400 block font-mono mt-0.5">{d.contact}</span>
                </div>
                <div className="text-right">
                  {d.remainingBalance > 0 ? (
                    <span className="text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20">
                      Bal: ₹{d.remainingBalance}
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Settle
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right panel */}
      <div className="lg:col-span-8 bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 min-h-[600px] overflow-y-auto">
        {!selectedDealer ? (
          <div className="flex flex-col items-center justify-center py-36 text-center text-slate-500 h-full">
            <Wallet className="w-16 h-16 text-slate-700 mb-2.5" />
            <h5 className="font-bold text-slate-300 text-sm">No Dealer Selected</h5>
            <p className="text-xs text-slate-500 mt-1 max-w-[280px]">
              Select a distributor from the left directory to log procurement bills, check ledger repayments, or record settlements.
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-xs">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-black text-white">{selectedDealer.name}</h3>
                <p className="text-slate-400 font-mono mt-1 text-[11px]">{selectedDealer.contact} | {selectedDealer.address || "No address log"}</p>
              </div>

              {selectedDealer.remainingBalance > 0 && (
                <button
                  onClick={() => setShowPayModal(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-colors shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                >
                  Record Settle Payment
                </button>
              )}
            </div>

            {/* Financial Ledger Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-800/50 p-3.5 rounded-xl border border-slate-700 font-mono">
                <span className="text-[10px] text-slate-400 font-sans block font-medium">Total Procurement purchases</span>
                <span className="text-base font-extrabold text-white block">₹{selectedDealer.totalPurchase}</span>
              </div>
              <div className="bg-slate-800/50 p-3.5 rounded-xl border border-slate-700 font-mono">
                <span className="text-[10px] text-slate-400 font-sans block font-medium">Paid Repayments</span>
                <span className="text-base font-extrabold text-emerald-400 block">₹{selectedDealer.paidAmount}</span>
              </div>
              <div className="bg-slate-800/50 p-3.5 rounded-xl border border-slate-700 font-mono">
                <span className="text-[10px] text-slate-400 font-sans block font-medium">Outstanding Balances</span>
                <span className={`text-base font-extrabold block ${selectedDealer.remainingBalance > 0 ? "text-amber-400 animate-pulse" : "text-emerald-400"}`}>
                  ₹{selectedDealer.remainingBalance}
                </span>
              </div>
            </div>

            {/* Ledger Payments History */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-white text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-400" /> Repayment Posting History
              </h4>

              {selectedPayments.length === 0 ? (
                <div className="text-center py-10 bg-slate-800/30 rounded-xl border border-dashed border-slate-700 text-slate-500">
                  No payment settlements posted for this supplier yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedPayments.map((pay) => (
                    <div key={pay.id} className="flex justify-between items-center bg-slate-800/50 p-3 rounded-xl border border-slate-700 font-mono hover:bg-slate-800 transition-colors">
                      <div>
                        <span className="text-[9px] text-slate-400 block">{new Date(pay.date).toLocaleString()}</span>
                        <p className="text-slate-200 font-sans text-[11px] font-semibold">{pay.reference}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-emerald-400 block text-[12px]">- ₹{pay.amount}</span>
                        <span className="text-[10px] text-slate-500 block font-normal">{pay.paymentMode} Mode</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: Add Dealer */}
      {showAddDealer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Register Supplier Partner</h4>
            <form onSubmit={handleDealerSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Company / Distributor Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aman Pharmaceuticals Ltd"
                  value={newDealer.name}
                  onChange={(e) => setNewDealer({ ...newDealer, name: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Mobile Contact Number</label>
                <input
                  type="tel"
                  required
                  placeholder="Enter supplier contact number"
                  value={newDealer.contact}
                  onChange={(e) => setNewDealer({ ...newDealer, contact: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Dealer Warehouse Address</label>
                <input
                  type="text"
                  placeholder="Commercial complex Indore"
                  value={newDealer.address}
                  onChange={(e) => setNewDealer({ ...newDealer, address: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDealer(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Record Repayment Settlement */}
      {showPayModal && selectedDealer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-sm p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-1">Post Supplier Settlement Payment</h4>
            <p className="text-rose-400 font-mono font-bold mb-4">Supplier Balance Due: ₹{selectedDealer.remainingBalance}</p>
            
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Payment Amount (₹)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono font-bold transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Repayment Posting Mode</label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-semibold transition-colors"
                >
                  <option value="CASH">CASH SETTLEMENT</option>
                  <option value="BANK_UPI">BANK TRANSFER / UPI</option>
                  <option value="CHEQUE">BANK CHEQUE POSTING</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Reference / Note</label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setPayAmount(selectedDealer.remainingBalance.toString())}
                  className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 rounded text-[10px] font-bold text-indigo-400 border border-indigo-500/20 transition-colors"
                >
                  Set Full Settlement
                </button>
                <button
                  type="button"
                  onClick={() => setPayAmount((selectedDealer.remainingBalance / 2).toString())}
                  className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 rounded text-[10px] font-bold text-indigo-400 border border-indigo-500/20 transition-colors"
                >
                  Set Half Settlement
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Commit Repayment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
