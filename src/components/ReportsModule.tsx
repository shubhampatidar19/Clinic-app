/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Bill, Medicine, PurchaseInvoice } from "../types";
import { Calendar, TrendingUp, AlertTriangle, FileSpreadsheet, Layers, ShoppingBag, Clock, ShieldAlert, BadgeInfo } from "lucide-react";

interface ReportsModuleProps {
  bills: Bill[];
  medicines: Medicine[];
  purchases: PurchaseInvoice[];
  onUpdateBill?: (id: string, updatedData: Partial<Bill>) => void;
  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;
}

export default function ReportsModule({
  bills,
  medicines,
  purchases,
  onUpdateBill,
  onUpdatePurchaseInvoice
}: ReportsModuleProps) {
  const [reportRange, setReportRange] = useState<"TODAY" | "WEEK" | "MONTH" | "YEAR">("TODAY");

  const [showEditBill, setShowEditBill] = useState(false);
  const [editingBill, setEditingBill] = useState<any>({});

  const [showViewBill, setShowViewBill] = useState(false);
  const [viewingBill, setViewingBill] = useState<any>(null);
  const [showViewPurchase, setShowViewPurchase] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<any>(null);



  // Filter bills by date range
  const activeBills = bills.filter((b) => !b.isDeleted);
  
  const getFilteredBills = () => {
    const now = new Date();
    return activeBills.filter((b) => {
      const billDate = new Date(b.dateTime);
      const diffMs = now.getTime() - billDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      if (reportRange === "TODAY") {
        return billDate.toDateString() === now.toDateString();
      }
      if (reportRange === "WEEK") {
        return diffDays <= 7;
      }
      if (reportRange === "MONTH") {
        return diffDays <= 30;
      }
      if (reportRange === "YEAR") {
        return diffDays <= 365;
      }
      return true;
    });
  };

  const filteredBills = getFilteredBills();

  const getFilteredPurchases = () => {
    const now = new Date();
    return purchases.filter((p) => {
      const invoiceDate = new Date(p.purchaseDate);
      const diffMs = now.getTime() - invoiceDate.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      if (reportRange === "TODAY") {
        return invoiceDate.toDateString() === now.toDateString();
      }
      if (reportRange === "WEEK") {
        return diffDays <= 7;
      }
      if (reportRange === "MONTH") {
        return diffDays <= 30;
      }
      if (reportRange === "YEAR") {
        return diffDays <= 365;
      }
      return true;
    });
  };

  const filteredPurchases = getFilteredPurchases();

  // Math Metrics
  const totalSales = filteredBills.reduce((acc, b) => acc + b.totalAmount, 0);
  const totalPaid = filteredBills.reduce((acc, b) => acc + b.paidAmount, 0);
  const totalDueOutstanding = filteredBills.reduce((acc, b) => acc + b.dueAmount, 0);

  // Profit calculation logic:
  // profit = item.total - (item.lowestUnitQty * med.purchasePrice)
  const totalProfit = filteredBills.reduce((acc, b) => {
    const billProfit = b.items.reduce((itemAcc, item) => {
      const med = medicines.find((m) => m.id === item.medicineId);
      const costPrice = med ? med.purchasePrice : 0;
      const totalCost = item.lowestUnitQuantity * costPrice;
      const profit = item.total - totalCost;
      return itemAcc + profit;
    }, 0);
    return acc + billProfit;
  }, 0);

  // Expiring medicines count (within 6 months)
  const now = new Date();
  const expiringMeds = medicines.filter((m) => {
    if (m.isDeleted) return false;
    const expDate = new Date(m.expiryDate);
    const diffMs = expDate.getTime() - now.getTime();
    const diffMonths = diffMs / (1000 * 60 * 60 * 24 * 30.5);
    return diffMonths <= 6 && diffMonths >= 0;
  });

  const expiredMeds = medicines.filter((m) => {
    if (m.isDeleted) return false;
    const expDate = new Date(m.expiryDate);
    return expDate.getTime() < now.getTime();
  });

  const lowStockCount = medicines.filter((m) => !m.isDeleted && m.currentStock <= m.minimumStock).length;

  // Export to spreadsheet simulation
  const handleExportExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Bill Number,Date,Customer Name,Subtotal,Discount,Tax,Grand Total,Payment Mode,Outstanding Due\n";

    filteredBills.forEach((b) => {
      csvContent += `${b.billNumber},${new Date(b.dateTime).toLocaleString()},${b.patientName},${b.subtotal},${b.discount},${b.tax},${b.totalAmount},${b.paymentMode},${b.dueAmount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Sales_Report_${reportRange}_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="reports-view-panel">
      
      {/* Top filter section */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-xs">
        <div className="flex gap-1.5">
          {(["TODAY", "WEEK", "MONTH", "YEAR"] as const).map((range) => (
            <button
              key={range}
              onClick={() => setReportRange(range)}
              className={`px-3.5 py-2 rounded-xl font-bold transition duration-150 ${
                reportRange === range
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {range}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            disabled={filteredBills.length === 0}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Sales CSV</span>
          </button>
          <button
            onClick={() => {
              let csvContent = "data:text/csv;charset=utf-8,";
              csvContent += "Invoice Number,Date,Dealer Name,Total Amount\n";

              filteredPurchases.forEach((p) => {
                csvContent += `${p.invoiceNumber},${new Date(p.purchaseDate).toLocaleString()},${p.dealerName},${p.totalAmount}\n`;
              });

              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute("download", `Purchase_Report_${reportRange}_${new Date().toISOString().split("T")[0]}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            disabled={filteredPurchases.length === 0}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Purchases CSV</span>
          </button>
        </div>
      </div>

      {/* Financial Bento Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Sales */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Gross Sales Invoices</span>
            <span className="text-xl font-black text-slate-800 font-mono">₹{totalSales.toFixed(2)}</span>
            <span className="text-[10px] text-indigo-500 block font-semibold">{filteredBills.length} invoices generated</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Profit metrics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Net Retail Profits</span>
            <span className="text-xl font-black text-emerald-700 font-mono">₹{totalProfit.toFixed(2)}</span>
            <span className="text-[10px] text-emerald-500 block font-semibold">
              {(totalSales > 0 ? (totalProfit / totalSales) * 100 : 0).toFixed(1)}% margins
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Cash flow collected */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Recovered cash collected</span>
            <span className="text-xl font-black text-slate-800 font-mono">₹{totalPaid.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400 block font-medium">Real-time drawer balance</span>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Pending outstandings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Udhar ledger</span>
            <span className="text-xl font-black text-rose-600 font-mono">₹{totalDueOutstanding.toFixed(2)}</span>
            <span className="text-[10px] text-rose-500 block font-semibold">Credit risk exposure</span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Alert Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Expiring / expired list */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-500" /> Shelf Expiry Warnings
          </h4>

          <div className="space-y-2.5 max-h-[250px] overflow-y-auto text-xs">
            {expiredMeds.map((m) => (
              <div key={m.id} className="flex justify-between items-center p-2.5 bg-rose-50 rounded-xl border border-rose-100">
                <div>
                  <span className="font-bold text-rose-800">{m.name}</span>
                  <span className="text-[10px] text-rose-500 block font-mono">Batch: {m.batchNumber} | Rack: {m.rackNumber || "Shelf"}</span>
                </div>
                <span className="font-mono font-bold text-rose-700 bg-white border border-rose-200 px-2 py-0.5 rounded uppercase text-[10px]">
                  Expired
                </span>
              </div>
            ))}

            {expiringMeds.map((m) => (
              <div key={m.id} className="flex justify-between items-center p-2.5 bg-amber-50 rounded-xl border border-amber-100">
                <div>
                  <span className="font-bold text-amber-800">{m.name}</span>
                  <span className="text-[10px] text-amber-600 block font-mono">Batch: {m.batchNumber} | Exp: {m.expiryDate}</span>
                </div>
                <span className="font-mono font-bold text-amber-700 bg-white border border-amber-200 px-2 py-0.5 rounded text-[10px]">
                  Expiring Soon
                </span>
              </div>
            ))}

            {expiringMeds.length === 0 && expiredMeds.length === 0 && (
              <p className="text-center text-slate-400 py-12 text-[11px]">All shelves are stocked with fresh batches.</p>
            )}
          </div>
        </div>

        {/* Low stock checklist */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <BadgeInfo className="w-4 h-4 text-indigo-500" /> Safety stock breaches ({lowStockCount})
          </h4>

          <div className="space-y-2.5 max-h-[250px] overflow-y-auto text-xs">
            {medicines.filter((m) => !m.isDeleted && m.currentStock <= m.minimumStock).map((m) => (
              <div key={m.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="font-bold text-slate-800">{m.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">Rack: {m.rackNumber} | Min Threshold: {m.minimumStock} tabs</span>
                </div>
                <span className="font-mono font-black text-rose-600">
                  {m.currentStock} tab left
                </span>
              </div>
            ))}

            {lowStockCount === 0 && (
              <p className="text-center text-slate-400 py-12 text-[11px]">All medicine item stocks are within safe limits.</p>
            )}
          </div>
        </div>
      </div>


      {showViewBill && viewingBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">View Sales Invoice - {viewingBill.billNumber}</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-300 border-b border-slate-800 pb-2">
                <span>Patient: <strong className="text-white">{viewingBill.patientName}</strong></span>
                <span>Date: {new Date(viewingBill.dateTime).toLocaleString()}</span>
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-4 font-bold text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <div className="col-span-2">Item</div>
                  <div className="text-right">Qty</div>
                  <div className="text-right">Total</div>
                </div>
                <div className="max-h-[250px] overflow-y-auto space-y-2">
                  {viewingBill.items.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-4 text-slate-300">
                      <div className="col-span-2">{item.name} <span className="text-[10px] text-slate-500 block">Rate: ₹{(item.total / item.quantitySold).toFixed(2)}</span></div>
                      <div className="text-right">{item.quantitySold} {item.soldUnitType}</div>
                      <div className="text-right font-mono text-emerald-400">₹{item.total.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2 grid grid-cols-2 text-slate-300">
                <div>Subtotal: ₹{viewingBill.subtotal.toFixed(2)}</div>
                <div className="text-right">Discount: ₹{viewingBill.discount.toFixed(2)}</div>
                <div>Tax: ₹{viewingBill.tax.toFixed(2)}</div>
                <div className="text-right font-bold text-emerald-400">Total: ₹{viewingBill.totalAmount.toFixed(2)}</div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowViewBill(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Sales Invoice</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateBill && editingBill.id) {
                onUpdateBill(editingBill.id, {
                  totalAmount: parseFloat(editingBill.totalAmount) || 0,
                  discount: parseFloat(editingBill.discount) || 0,
                  paymentMode: editingBill.paymentMode
                });
              }
              setShowEditBill(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingBill.totalAmount || ""}
                  onChange={(e) => setEditingBill({ ...editingBill, totalAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Discount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingBill.discount || ""}
                  onChange={(e) => setEditingBill({ ...editingBill, discount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Payment Mode</label>
                <select
                  value={editingBill.paymentMode || "CASH"}
                  onChange={(e) => setEditingBill({ ...editingBill, paymentMode: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  <option value="CASH">CASH</option>
                  <option value="CREDIT">CREDIT</option>
                  <option value="UPI">UPI / ONLINE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditBill(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
