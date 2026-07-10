/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Medicine} from "../types";
import { Search, Plus, Trash2, Filter, AlertTriangle, Layers, Edit3, Check, CheckSquare, ListPlus, Send, FileSpreadsheet } from "lucide-react";

interface InventoryPharmacyProps {
  medicineGroups?: string[];
  onUpdateMedicineGroups?: (groups: string[]) => void;
  medicines: Medicine[];
  onAddMedicine: (medicineData: Omit<Medicine, "id" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onUpdateStock: (id: string, newStock: number) => void;
  onDeleteMedicine: (id: string) => void;
  onUpdateMedicine?: (id: string, updatedData: Partial<Medicine>) => void;
}

export default function InventoryPharmacy({
  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],
  onUpdateMedicineGroups,
  medicines,
  onAddMedicine,
  onUpdateStock,
  onDeleteMedicine,
  onUpdateMedicine
}: InventoryPharmacyProps) {
  // Inventory UI Filter State
  const [selectedCategory, setSelectedCategory] = useState<string | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [stockEditId, setStockEditId] = useState<string | null>(null);
  const [stockEditValue, setStockEditValue] = useState("");

  // Order List state
  const [orderListChecked, setOrderListChecked] = useState<Record<string, boolean>>({});
  const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({});
  const [showOrderListDrawer, setShowOrderListDrawer] = useState(false);
  const [orderSupplier, setOrderSupplier] = useState("ALL");

  const [manualAddSearch, setManualAddSearch] = useState("");


  // Add Medicine Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [showGroupsManager, setShowGroupsManager] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  const [showEditMedForm, setShowEditMedForm] = useState(false);
  const [editingMed, setEditingMed] = useState<any>({});

  const [newMed, setNewMed] = useState({
    name: "",
    genericName: "",
    brand: "",
    company: "",
    batchNumber: "B-" + Math.floor(100000 + Math.random() * 900000),
    expiryDate: "2027-12-31",
    purchasePrice: 1.0,
    mrp: 2.5,
    sellingPrice: 2.0,
    gstPercent: 0,
    currentStock: 100,
    minimumStock: 15,
    rackNumber: "A-01",
    category: "Tablets",
    boxToStrips: 10,
    stripToTablets: 10
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name.trim() || !newMed.batchNumber.trim()) return;
    onAddMedicine(newMed);
    setShowAddForm(false);
    setNewMed({
      name: "",
      genericName: "",
      brand: "",
      company: "",
      batchNumber: "B-" + Math.floor(100000 + Math.random() * 900000),
      expiryDate: "2027-12-31",
      purchasePrice: 1.0,
      mrp: 2.5,
      sellingPrice: 2.0,
      currentStock: 100,
      minimumStock: 15,
      rackNumber: "A-01",
      category: "Tablets",
      boxToStrips: 10,
      stripToTablets: 10
    });
  };

  const handleSaveStockEdit = (id: string) => {
    const qty = parseInt(stockEditValue);
    if (isNaN(qty) || qty < 0) return;
    onUpdateStock(id, qty);
    setStockEditId(null);
  };

  // Compile Low Stock items
  const lowStockItems = medicines.filter(
    (m) => !m.isDeleted && m.currentStock <= m.minimumStock
  );

  // Compile Order List trigger dispatch
  const handleDispatchOrderList = () => {
    const selectedMedIds = Object.keys(orderListChecked).filter((id) => orderListChecked[id]);
    if (selectedMedIds.length === 0) {
      alert("Please select at least one medicine to order!");
      return;
    }
    const orderDetails = selectedMedIds
      .map((id) => {
        const med = medicines.find((m) => m.id === id);
        const qty = orderQuantities[id] || (med ? med.minimumStock * 3 : 0);
        return med ? `- ${med.name} (Qty required: ${qty})` : "";
      })
      .filter(Boolean)
      .join("\n");

    const link = `https://wa.me/?text=${encodeURIComponent(
      `Purchase Order\nSupplier: ${orderSupplier}\nPlease dispatch the following stock requirements:\n\n${orderDetails}\n\nGenerated from Aman ERP Smart Order List.`
    )}`;
    window.open(link, "_blank");
    setOrderListChecked({});
    setOrderQuantities({});
    setShowOrderListDrawer(false);
  };

  // Filter lists
  const activeMeds = medicines.filter((m) => !m.isDeleted);
  const filteredMeds = activeMeds.filter((m) => {
    const matchesCategory = selectedCategory === "ALL" || m.category === selectedCategory;
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.batchNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6" id="inventory-view">
      
      {/* Search and Action Bar */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search shelf locator, batch IDs, active molecules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl text-xs focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex gap-1">
            <button
              onClick={() => {
                // Precheck all low stock
                const prechecked: Record<string, boolean> = {};
                lowStockItems.forEach((m) => {
                  prechecked[m.id] = true;
                });
                setOrderListChecked(prechecked);
                setShowOrderListDrawer(true);
              }}
              className="px-3 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <ListPlus className="w-4 h-4" />
              <span>Order List ({lowStockItems.length})</span>
            </button>
            <button
              onClick={() => {
                let csvContent = "data:text/csv;charset=utf-8,";
                csvContent += "Medicine Name,Generic Name,Brand,Company,Category,Batch Number,Expiry Date,Rack Number,Current Stock,Minimum Stock,Purchase Price,MRP,Selling Price\n";
                filteredMeds.forEach((m) => {
                  csvContent += `"${m.name}","${m.genericName}","${m.brand}","${m.company}","${m.category}","${m.batchNumber}","${m.expiryDate}","${m.rackNumber}",${m.currentStock},${m.minimumStock},${m.purchasePrice},${m.mrp},${m.sellingPrice}\n`;
                });
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", `Inventory_Pharmacy_${new Date().toISOString().split("T")[0]}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.2)]"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Medicine</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Tabs filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
        <button
          onClick={() => setSelectedCategory("ALL")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
            selectedCategory === "ALL"
              ? "bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.3)]"
              : "bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-400 hover:text-white"
          }`}
        >
          All Medicines ({activeMeds.length})
        </button>
        {medicineGroups.map((cat) => {
          const count = activeMeds.filter((m) => m.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-[0_0_10px_rgba(79,70,229,0.3)]"
                  : "bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Inventory master table list */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3 px-4">Medicine Item</th>
                <th>Company</th>
                <th>Composition</th>
                <th>Loc/Rack</th>
                <th>Batch/Expiry</th>
                <th className="text-center font-mono">Box Multipliers</th>
                <th className="text-right">Stock Level</th>
                <th className="text-right">Selling Price</th>
                <th className="text-right px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredMeds.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-24 text-slate-500 text-xs">
                    No medicines found in catalog database. Create a product profile.
                  </td>
                </tr>
              ) : (
                filteredMeds.map((med) => {
                  const isLow = med.currentStock <= med.minimumStock;
                  return (
                    <tr key={med.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white text-[13px]">{med.name}</div>
                        <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-full font-mono font-medium">
                          {med.category}
                        </span>
                      </td>
                      <td className="text-slate-400">{med.brand} / {med.company}</td>
                      <td className="text-slate-400 max-w-[140px] truncate" title={med.genericName}>
                        {med.genericName}
                      </td>
                      <td className="font-mono text-slate-300 font-semibold">{med.rackNumber || "Shelf A"}</td>
                      <td className="font-mono text-slate-400">
                        <div className="text-slate-300">{med.batchNumber}</div>
                        <span className="text-[10px]">Exp: {med.expiryDate}</span>
                      </td>
                      <td className="text-center font-mono text-[10px] text-slate-400">
                        1 Box = {med.boxToStrips} Strips ({med.stripToTablets} Tab/Strip)
                      </td>
                      <td className="text-right">
                        {stockEditId === med.id ? (
                          <div className="flex items-center justify-end gap-1">
                            <input
                              type="number"
                              value={stockEditValue}
                              onChange={(e) => setStockEditValue(e.target.value)}
                              className="w-14 px-1 py-0.5 bg-slate-800 border border-slate-700 text-white rounded text-center text-xs focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              onClick={() => handleSaveStockEdit(med.id)}
                              className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-500 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => {
                              setStockEditId(med.id);
                              setStockEditValue(med.currentStock.toString());
                            }}
                            className="cursor-pointer group flex items-center justify-end gap-1"
                          >
                            <span className={`font-mono font-bold ${isLow ? "text-rose-400 font-black animate-pulse" : "text-emerald-400"}`}>
                              {med.currentStock} tab
                            </span>
                            <Edit3 className="w-3 h-3 text-slate-500 group-hover:text-slate-400 transition-colors opacity-0 group-hover:opacity-100" />
                          </div>
                        )}
                        {isLow && (
                          <span className="text-[9px] text-rose-500 font-medium block">Below limit ({med.minimumStock})</span>
                        )}
                      </td>
                      <td className="text-right font-mono font-bold text-slate-200">
                        ₹{med.sellingPrice.toFixed(2)}
                        <span className="text-[10px] text-slate-500 block font-normal">MRP: ₹{med.mrp.toFixed(1)}</span>
                      </td>
                      <td className="text-right px-4">
                        <button
                          onClick={() => {
                            if (confirm(`Archive medicine ${med.name} from active database?`)) {
                              onDeleteMedicine(med.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingMed(med);
                            setShowEditMedForm(true);
                          }}
                          className="p-1.5 hover:bg-indigo-500/10 text-slate-500 hover:text-indigo-400 rounded-lg transition-colors ml-1"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MEDICINE FULL DRAW MODAL */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-700 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h4 className="text-base font-bold text-white mb-4">Add Pharmacy Medicine Master Entry</h4>
            
            <form onSubmit={handleAddSubmit} className="grid grid-cols-2 gap-4 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-400 font-semibold mb-1">Medicine Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Atorvastatin 10mg"
                  value={newMed.name}
                  onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Generic Name / Composition (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Atorvastatin"
                  value={newMed.genericName}
                  onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Brand Name / Manufacturer (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Lipitor 10"
                  value={newMed.brand}
                  onChange={(e) => setNewMed({ ...newMed, brand: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Manufacturing Company</label>
                <input
                  type="text"
                  placeholder="Pfizer / Cipla"
                  value={newMed.company}
                  onChange={(e) => setNewMed({ ...newMed, company: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Group Category</label>
                <select
                  value={newMed.category}
                  onChange={(e) => setNewMed({ ...newMed, category: e.target.value as string })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  {medicineGroups.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                <input
                  type="text"
                  required
                  value={newMed.batchNumber}
                  onChange={(e) => setNewMed({ ...newMed, batchNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={newMed.expiryDate}
                  onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Rack / Shelf Locator</label>
                <input
                  type="text"
                  placeholder="Shelf A-03"
                  value={newMed.rackNumber}
                  onChange={(e) => setNewMed({ ...newMed, rackNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Starting Stock (tablets)</label>
                <input
                  type="number"
                  required
                  value={newMed.currentStock}
                  onChange={(e) => setNewMed({ ...newMed, currentStock: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Minimum Alarm Stock limit</label>
                <input
                  type="number"
                  required
                  value={newMed.minimumStock}
                  onChange={(e) => setNewMed({ ...newMed, minimumStock: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div className="col-span-2 bg-slate-800/50 p-3 rounded-lg border border-slate-700 space-y-3">
                <span className="font-bold text-slate-300 block">Unit Conversion Multipliers (For loose selling)</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Strips per Box</label>
                    <input
                      type="number"
                      required
                      value={newMed.boxToStrips}
                      onChange={(e) => setNewMed({ ...newMed, boxToStrips: parseInt(e.target.value) || 1 })}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-600 text-white rounded focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Tablets / Units per Strip</label>
                    <input
                      type="number"
                      required
                      value={newMed.stripToTablets}
                      onChange={(e) => setNewMed({ ...newMed, stripToTablets: parseInt(e.target.value) || 1 })}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-600 text-white rounded focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="col-span-2 border-t border-slate-700 pt-3 grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Price (Tablet)</label>
                  <input
                    type="number"
                    step="any"
                    value={newMed.purchasePrice}
                    onChange={(e) => setNewMed({ ...newMed, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">MRP (Tablet)</label>
                  <input
                    type="number"
                    step="any"
                    value={newMed.mrp}
                    onChange={(e) => setNewMed({ ...newMed, mrp: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (Tablet)</label>
                  <input
                    type="number"
                    step="any"
                    value={newMed.sellingPrice}
                    onChange={(e) => setNewMed({ ...newMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">GST (%)</label>
                  <input
                    type="number"
                    value={newMed.gstPercent || ""}
                    onChange={(e) => setNewMed({ ...newMed, gstPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-700 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Register Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMPACT ORDER LIST DISPATCH DRAW BOX */}
      {showOrderListDrawer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-end z-50">
          <div className="bg-slate-900 h-full w-full max-w-md p-6 border-l border-slate-800 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="text-rose-500 w-4 h-4" /> Safety Threshold Order Book
                </h4>
                <button onClick={() => setShowOrderListDrawer(false)} className="text-slate-500 hover:text-slate-300 transition-colors font-bold">✕</button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 font-semibold text-xs mb-1">Filter by Supplier / Company</label>
                  <select
                    value={orderSupplier}
                    onChange={(e) => setOrderSupplier(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 transition-colors text-xs"
                  >
                    <option value="ALL">All Suppliers</option>
                    {Array.from(new Set(medicines.map(m => m.company).filter(Boolean))).map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <label className="block text-slate-400 font-semibold text-xs mb-1">Manually Add to Order</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search medicine to add..."
                      value={manualAddSearch}
                      onChange={(e) => setManualAddSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 text-xs"
                    />
                    {manualAddSearch && (
                      <div className="absolute top-full left-0 right-0 mt-1 max-h-32 overflow-y-auto bg-slate-800 border border-slate-700 rounded shadow-xl z-10">
                        {activeMeds
                          .filter(m => m.name.toLowerCase().includes(manualAddSearch.toLowerCase()) || m.genericName.toLowerCase().includes(manualAddSearch.toLowerCase()))
                          .map(m => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setOrderListChecked({ ...orderListChecked, [m.id]: true });
                                if (!orderQuantities[m.id]) {
                                  setOrderQuantities({ ...orderQuantities, [m.id]: m.minimumStock * 3 || 10 });
                                }
                                setManualAddSearch("");
                              }}
                              className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors"
                            >
                              <div className="font-bold">{m.name}</div>
                              <div className="text-[10px] opacity-80">Stock: {m.currentStock}</div>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>


                {/* Items selection checklist */}
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Select Medicines to Procure</span>
                <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                  {/* Always show manually checked items first, then low stock items */}
                  {(() => {
                    const lowStockSet = new Set(lowStockItems.map(m => m.id));
                    const checkedIds = Object.keys(orderListChecked).filter(id => orderListChecked[id]);
                    const checkedNotInLow = checkedIds.filter(id => !lowStockSet.has(id));
                    
                    const listToRender = [
                      ...activeMeds.filter(m => checkedNotInLow.includes(m.id)),
                      ...lowStockItems.filter(m => orderSupplier === "ALL" || m.company === orderSupplier)
                    ];
                    
                    const uniqueList = Array.from(new Set(listToRender));

                    if (uniqueList.length === 0) {
                      return <p className="text-center text-xs text-slate-500 py-6">All items are fully stocked for this supplier.</p>;
                    }
                    
                    return uniqueList.map((med) => (
                      <div key={med.id} className="flex flex-col gap-2 p-2.5 bg-slate-800/40 rounded border border-slate-700 text-xs transition-colors">
                        <label className="flex justify-between items-center cursor-pointer">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={orderListChecked[med.id] || false}
                              onChange={(e) => {
                                setOrderListChecked({
                                  ...orderListChecked,
                                  [med.id]: e.target.checked
                                });
                              }}
                              className="rounded bg-slate-900 border-slate-600 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <div>
                              <span className="font-semibold text-slate-200">{med.name}</span>
                              <span className="text-[10px] text-slate-500 block font-mono">Current Stock: {med.currentStock} units</span>
                            </div>
                          </div>
                        </label>
                        {orderListChecked[med.id] && (
                          <div className="flex items-center justify-between pl-6">
                            <span className="text-[10px] text-slate-400 font-semibold">Order Qty:</span>
                            <input
                              type="number"
                              value={orderQuantities[med.id] !== undefined ? orderQuantities[med.id] : med.minimumStock * 3}
                              onChange={(e) => setOrderQuantities({ ...orderQuantities, [med.id]: parseInt(e.target.value) || 0 })}
                              className="w-20 p-1 bg-slate-900 border border-slate-700 text-white rounded text-center focus:outline-none focus:border-indigo-500 font-mono text-[10px]"
                            />
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-3.5">
              <p className="text-[11px] text-slate-400">
                Procure stock requirements immediately. Clicking dispatch compiles the procurement order directly into a WhatsApp order sheet.
              </p>
              <button
                onClick={handleDispatchOrderList}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors shadow-[0_0_10px_rgba(79,70,229,0.3)] flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Procurement Purchase Order</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditMedForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-lg font-bold text-white mb-6">Edit Medicine Details</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateMedicine && editingMed.id) {
                onUpdateMedicine(editingMed.id, editingMed);
              }
              setShowEditMedForm(false);
            }} className="space-y-5">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Medicine Trade Name</label>
                  <input
                    type="text" required
                    value={editingMed.name || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Generic Content Name (Optional)</label>
                  <input
                    type="text"
                    value={editingMed.genericName || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, genericName: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand (Optional)</label>
                  <input
                    type="text"
                    value={editingMed.brand || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, brand: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Drug Category</label>
                  <select
                    value={editingMed.category || "Tablets"}
                    onChange={(e) => setEditingMed({ ...editingMed, category: e.target.value as string })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  >
                    {medicineGroups.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-4">
                 <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.purchasePrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, purchasePrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">MRP (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.mrp || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, mrp: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.sellingPrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, sellingPrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">GST (%)</label>
                  <input
                    type="number"
                    value={editingMed.gstPercent || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, gstPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 border-t border-slate-800 pt-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Current Stock</label>
                  <input
                    type="number" required
                    value={editingMed.currentStock || 0}
                    onChange={(e) => setEditingMed({ ...editingMed, currentStock: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Min Stock Limit</label>
                  <input
                    type="number" required
                    value={editingMed.minimumStock || 0}
                    onChange={(e) => setEditingMed({ ...editingMed, minimumStock: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editingMed.batchNumber || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, batchNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                  <input
                    type="date" required
                    value={editingMed.expiryDate || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditMedForm(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
                >
                  Cancel Edit
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showGroupsManager && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Layers className="w-5 h-5 text-indigo-400" /> Manage Medicine Groups</h4>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto mb-4 border border-slate-800 p-2 rounded-xl">
              {medicineGroups.map((group, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-800 p-2 rounded-lg">
                  <span className="text-slate-200 font-semibold">{group}</span>
                  <button
                    onClick={() => {
                      if (onUpdateMedicineGroups) {
                        onUpdateMedicineGroups(medicineGroups.filter((_, i) => i !== idx));
                      }
                    }}
                    className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {medicineGroups.length === 0 && (
                <div className="text-center text-slate-500 py-4">No groups added yet.</div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New Group Name..."
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="flex-1 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={() => {
                  if (newGroupName.trim() && onUpdateMedicineGroups && !medicineGroups.includes(newGroupName.trim())) {
                    onUpdateMedicineGroups([...medicineGroups, newGroupName.trim()]);
                    setNewGroupName("");
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition"
              >
                Add
              </button>
            </div>

            <div className="flex justify-end pt-4 mt-4 border-t border-slate-800">
              <button
                onClick={() => setShowGroupsManager(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
