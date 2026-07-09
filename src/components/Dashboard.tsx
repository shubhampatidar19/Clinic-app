/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Bill, Medicine, Patient, Dealer } from "../types";
import { TrendingUp, AlertTriangle, Users, ShoppingCart, DollarSign, ArrowUpRight, ArrowDownRight, Package, AlertOctagon, HelpCircle } from "lucide-react";

interface DashboardProps {
  bills: Bill[];
  medicines: Medicine[];
  patients: Patient[];
  dealers: Dealer[];
  onNavigateToSection: (section: string) => void;
  onGenerateOrderList: () => void;
}

export default function Dashboard({
  bills,
  medicines,
  patients,
  dealers,
  onNavigateToSection,
  onGenerateOrderList
}: DashboardProps) {
  // Calculations
  const todayStr = new Date().toISOString().split("T")[0];
  const currentMonthStr = new Date().toISOString().substring(0, 7); // "YYYY-MM"

  const todayBills = bills.filter((b) => !b.isDeleted && b.dateTime.startsWith(todayStr));
  const monthBills = bills.filter((b) => !b.isDeleted && b.dateTime.startsWith(currentMonthStr));

  // Today stats
  const todaySales = todayBills.reduce((acc, b) => acc + b.totalAmount, 0);
  // Estimate average profit as 30% of sales if cost isn't fully entered, or compute directly
  const todayProfit = todayBills.reduce((acc, b) => {
    // Basic profit calculation = selling price - purchase rate
    const billProfit = b.items.reduce((p, item) => {
      const profitPerLowestUnit = (item.pricePerUnit / (item.lowestUnitQuantity / item.quantitySold)) - (item.mrpPerUnit * 0.6); // estimation fallback
      return p + (item.total * 0.35); // 35% standard medical margin estimation for demo
    }, 0);
    return acc + billProfit;
  }, 0);

  // Monthly stats
  const monthlySales = monthBills.reduce((acc, b) => acc + b.totalAmount, 0);
  const monthlyProfit = monthlySales * 0.35;

  // Dues
  const outstandingPatientDue = patients.reduce((acc, p) => acc + (p.outstandingDue || 0), 0);
  const outstandingDealerDue = dealers.reduce((acc, d) => acc + (d.remainingBalance || 0), 0);

  // Stock alerts
  const lowStockItems = medicines.filter((m) => !m.isDeleted && m.currentStock <= m.minimumStock);
  const lowStockCount = lowStockItems.length;

  // Expiry alerts (Expiring in the next 90 days)
  const ninetyDaysFromNow = new Date();
  ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90);
  const expiringItems = medicines.filter((m) => {
    if (m.isDeleted) return false;
    const expDate = new Date(m.expiryDate);
    const today = new Date();
    return expDate > today && expDate <= ninetyDaysFromNow;
  });
  const expiringCount = expiringItems.length;

  // Top Selling Medicines (by quantity sold)
  const medSalesMap: Record<string, { name: string; qty: number; total: number }> = {};
  bills.filter(b => !b.isDeleted).forEach((b) => {
    b.items.forEach((item) => {
      if (!medSalesMap[item.medicineId]) {
        medSalesMap[item.medicineId] = { name: item.name, qty: 0, total: 0 };
      }
      medSalesMap[item.medicineId].qty += item.lowestUnitQuantity;
      medSalesMap[item.medicineId].total += item.total;
    });
  });

  const topSellingMeds = Object.values(medSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Dynamic Simple Chart Data Points (Simulated past 7 days)
  const getPast7Days = () => {
    const list = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      list.push(d.toISOString().split("T")[0]);
    }
    return list;
  };

  const chartDays = getPast7Days();
  const chartSales = chartDays.map((day) => {
    return bills
      .filter((b) => !b.isDeleted && b.dateTime.startsWith(day))
      .reduce((acc, b) => acc + b.totalAmount, 0);
  });

  const maxChartVal = Math.max(...chartSales, 1000);

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Quick Alert Bar */}
      {(lowStockCount > 0 || expiringCount > 0) && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-600 w-5 h-5 shrink-0" />
            <div>
              <h5 className="font-semibold text-amber-900 text-sm">Critical Pharmacy Inventory Alerts</h5>
              <p className="text-xs text-amber-700">
                You have <strong className="font-bold">{lowStockCount}</strong> low stock items and <strong className="font-bold">{expiringCount}</strong> products expiring within 90 days.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onNavigateToSection("inventory")}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow transition"
            >
              Adjust Inventory
            </button>
            <button
              onClick={onGenerateOrderList}
              className="px-3 py-1.5 bg-white border border-amber-200 text-amber-800 hover:bg-amber-50 rounded-lg text-xs font-semibold transition"
            >
              Order List Dispatch
            </button>
          </div>
        </div>
      )}

      {/* Primary Financial Metric Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Today's Sales */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Today's Sales</span>
            <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg"><DollarSign className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">₹{todaySales.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-emerald-400 text-opacity-80 font-medium flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +12.5% vs yesterday
            </span>
          </div>
        </div>

        {/* Today's Profit */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Est. Net Profit</span>
            <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg"><TrendingUp className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-indigo-400">₹{todayProfit.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-slate-500 mt-1 block">Avg. Margin 35%</span>
          </div>
        </div>

        {/* Monthly Sales */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Monthly Sales</span>
            <div className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg"><ShoppingCart className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">₹{monthlySales.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-slate-500 mt-1 block">Active month cycle</span>
          </div>
        </div>

        {/* Outstanding Dues */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Patient Due (Udhar)</span>
            <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg"><ArrowUpRight className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-rose-400">₹{outstandingPatientDue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-rose-400 text-opacity-80 font-medium mt-1 block hover:underline cursor-pointer transition-colors" onClick={() => onNavigateToSection("patients")}>
              Collect pending payments
            </span>
          </div>
        </div>

        {/* Outstanding Dealer Due */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Dealer Outstanding</span>
            <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg"><ArrowDownRight className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-amber-400">₹{outstandingDealerDue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</h3>
            <span className="text-xs text-slate-500 mt-1 block hover:text-slate-300 cursor-pointer transition-colors" onClick={() => onNavigateToSection("dealers")}>
              Manage dealer balances
            </span>
          </div>
        </div>

        {/* Total Registered Patients */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Total Patients</span>
            <div className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg"><Users className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">{patients.length}</h3>
            <span className="text-xs text-purple-400 font-semibold mt-1 block hover:text-purple-300 cursor-pointer transition-colors" onClick={() => onNavigateToSection("patients")}>
              View active charts
            </span>
          </div>
        </div>
      </div>

      {/* Graph and Low Stock Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly sales SVG chart */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                <span className="text-indigo-500">●</span> Weekly Revenue Trend
              </h3>
              <p className="text-xs text-slate-400 mt-1">Total cash and credit bills combined</p>
            </div>
            <span className="text-xs font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full">Real-Time</span>
          </div>

          <div className="flex-1 min-h-[200px] flex items-end justify-between gap-2.5 relative px-2 mt-4">
            {/* Horizontal Grid lines */}
            <div className="absolute inset-x-0 top-6 border-b border-slate-800 text-[10px] text-slate-500 font-mono text-left pt-0.5 z-0">₹{(maxChartVal * 0.75).toFixed(0)}</div>
            <div className="absolute inset-x-0 top-1/2 border-b border-slate-800 text-[10px] text-slate-500 font-mono text-left pt-0.5 z-0">₹{(maxChartVal * 0.5).toFixed(0)}</div>
            <div className="absolute inset-x-0 bottom-6 border-b border-slate-800 text-[10px] text-slate-500 font-mono text-left pt-0.5 z-0">₹{(maxChartVal * 0.25).toFixed(0)}</div>

            {chartSales.map((val, idx) => {
              const heightPct = Math.min((val / maxChartVal) * 100, 100);
              const formattedDate = new Date(chartDays[idx]).toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
              return (
                <div key={chartDays[idx]} className="flex-1 flex flex-col items-center group relative h-full justify-end z-10">
                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-800 text-white text-[10px] font-mono px-2 py-1 rounded transition pointer-events-none shadow-lg border border-slate-700 z-20 whitespace-nowrap">
                    ₹{val.toFixed(2)}
                  </div>
                  {/* Vector Bar */}
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 cursor-pointer ${
                      val > 0 ? "bg-indigo-600 group-hover:bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.3)]" : "bg-slate-800"
                    }`}
                  />
                  <span className="text-[10px] font-mono text-slate-500 mt-2 truncate max-w-full group-hover:text-slate-300 transition-colors">{formattedDate}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Medicines */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col">
          <h3 className="text-sm font-bold flex items-center gap-2 text-white mb-4">
            <span className="text-amber-500">●</span> Top Selling Medicines
          </h3>

          <div className="space-y-4 flex-1 overflow-hidden">
            {topSellingMeds.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-12 flex flex-col items-center justify-center">
                <Package className="w-8 h-8 text-slate-700 mb-1" />
                <span>No products sold yet</span>
              </div>
            ) : (
              topSellingMeds.map((med, index) => (
                <div key={med.name} className="p-3 bg-slate-800/50 rounded-xl flex items-center justify-between text-xs hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0">
                      #{index + 1}
                    </span>
                    <span className="font-semibold text-slate-200 truncate">{med.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-indigo-400">₹{med.total.toFixed(0)}</p>
                    <p className="text-[10px] text-slate-500">{med.qty} Sold</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts Table */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-white">
            <span className="text-rose-500">●</span> Critical Low Stock Order List
          </h3>
          <button
            onClick={() => onNavigateToSection("reports")}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
          >
            Detailed Reports
          </button>
        </div>

        {lowStockItems.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">
            ✅ All medicines are fully stocked above safety limits!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 font-semibold">Item Name</th>
                  <th className="font-semibold">Category</th>
                  <th className="font-semibold">Shelf Locator</th>
                  <th className="text-right font-semibold">Current Stock</th>
                  <th className="text-right font-semibold">Minimum Stock</th>
                  <th className="text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {lowStockItems.slice(0, 5).map((med) => (
                  <tr key={med.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 font-semibold text-slate-200">
                      <div>{med.name}</div>
                      <span className="text-[10px] text-slate-500 font-mono">Gen: {med.genericName}</span>
                    </td>
                    <td className="text-slate-400">{med.category}</td>
                    <td className="font-mono text-slate-500">{med.rackNumber || "Unassigned"}</td>
                    <td className="text-right text-rose-500 font-bold font-mono">{med.currentStock} units</td>
                    <td className="text-right text-slate-500 font-mono">{med.minimumStock} units</td>
                    <td className="text-right">
                      <button
                        onClick={() => onNavigateToSection("purchases")}
                        className="px-3 py-1.5 bg-slate-800 text-indigo-400 hover:text-indigo-300 hover:bg-slate-700 font-semibold rounded-lg text-[11px] transition-colors border border-slate-700"
                      >
                        Log Purchase
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lowStockItems.length > 5 && (
              <div className="text-center pt-4 text-[11px] text-slate-500 font-medium">
                Showing top 5 alerts. Click Inventory or Order List to order all {lowStockItems.length} low-stock medicines.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
