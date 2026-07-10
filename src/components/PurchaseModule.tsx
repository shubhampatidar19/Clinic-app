/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Dealer, Medicine, PurchaseInvoice, PurchaseItem } from "../types";
import { Plus, Trash2, ShieldCheck, Sparkles, FileSpreadsheet, Upload, Clipboard, CheckCircle2, RefreshCw, Layers, Edit3 } from "lucide-react";

interface PurchaseModuleProps {
  medicineGroups?: string[];
  onUpdateMedicineGroups?: (groups: string[]) => void;
  dealers: Dealer[];
  medicines: Medicine[];
  onAddPurchaseInvoice: (invoiceData: Omit<PurchaseInvoice, "id" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;
}

const SAMPLE_OCR_INVOICE_TXT = `
MAX PHARMACEUTICALS DISTRIBUTORS
Invoice No: GST-884920
Date: 2026-07-01
To: Aman Medical Store Indore

PRODUCT LIST:
1. PAN-40 TAB (Pantoprazole 40mg)
   Batch: BPNT8812 | Exp: 09/2027
   Qty: 100 Boxes (10x10 pack)
   Free: 10 Boxes (Scheme 100+10 Free)
   Purchase Rate: 280.00 per Box
   MRP: 450.00 per Box | Sale Rate: 420.00 per Box
   GST: 12% | Discount: 5%

2. BRUFEN 400 (Ibuprofen 400mg)
   Batch: BRU40192 | Exp: 12/2027
   Qty: 50 Strips (15 tab pack)
   Free: 5 Strips
   Purchase Rate: 15.00 per Strip
   MRP: 25.00 per Strip | Sale Rate: 22.00 per Strip
   GST: 12% | Discount: 0%

Total Base Amount: ₹28,750.00
Net GST Tax: ₹3,450.00
Discount: ₹1,400.00
GRAND TOTAL INVOICE: ₹30,800.00
`;

export default function PurchaseModule({
  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],
  dealers,
  medicines,
  onAddPurchaseInvoice,
  onUpdatePurchaseInvoice
}: PurchaseModuleProps) {
  const [activeTab, setActiveTab] = useState<"MANUAL" | "AI_OCR" | "BULK_EXCEL">("MANUAL");

  const [showEditPurchase, setShowEditPurchase] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<any>({});

  const [showViewPurchase, setShowViewPurchase] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<any>(null);



  // === MANUAL PURCHASE FORM STATE ===
  const [selectedDealerId, setSelectedDealerId] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [flatDiscount, setFlatDiscount] = useState("0");
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItem[]>([]);

  // Item form inputs
  const [newItem, setNewItem] = useState({
    medicineName: "",
    genericName: "",
    brand: "",
    company: "",
    category: "Tablets",
    rackNumber: "A-01",
    batchNumber: "",
    expiryDate: "2027-12-31",
    boxToStrips: 10,
    stripToTablets: 10,
    pack: "10 TAB",
    purchaseUnit: "STRIP" as "BOX" | "STRIP" | "TABLET",
    quantity: 10,
    freeQuantity: 0,
    purchaseRate: 15.0,
    mrp: 25.0,
    sellingPrice: 22.0,
    gstPercent: 12,
    discountPercent: 0
  });

  // === AI OCR PARSER STATE ===
  const [ocrText, setOcrText] = useState(SAMPLE_OCR_INVOICE_TXT);
  const [parsing, setParsing] = useState(false);
  const [parsedDataPreview, setParsedDataPreview] = useState<any | null>(null);
  const [ocrLog, setOcrLog] = useState("");

  // === BULK EXCEL STATE ===
  const [excelPreviewRows, setExcelPreviewRows] = useState<any[]>([]);
  
  const [editImportType, setEditImportType] = useState<"OCR" | "EXCEL" | null>(null);
  const [editImportIdx, setEditImportIdx] = useState<number>(-1);
  const [editImportData, setEditImportData] = useState<any>(null);

  // Search existing medicines
  const [showItemSearch, setShowItemSearch] = useState(false);
  const [showEditItemSearch, setShowEditItemSearch] = useState(false);

  const [mappedColumns, setMappedColumns] = useState<Record<string, string>>({
    name: "0",
    batch: "1",
    expiry: "2:date",
    qty: "3",
    purchase: "4",
    selling: "5",
    pack: "6",
    free: "7"
  });

  // Manual Item Operations
  const handleAddManualItem = () => {
    if (!newItem.medicineName.trim() || !newItem.batchNumber.trim()) {
      alert("Please enter both Medicine Name and Batch Number!");
      return;
    }

    const itemTotal = newItem.quantity * newItem.purchaseRate;
    const itemDiscount = itemTotal * (newItem.discountPercent / 100);
    const calculatedTotal = itemTotal - itemDiscount;

    setPurchaseItems([
      ...purchaseItems,
      {
        ...newItem,
        total: calculatedTotal
      }
    ]);

    // reset item details
    setNewItem({
      medicineName: "",
      genericName: "",
      brand: "",
      company: "",
      category: "Tablets",
      rackNumber: "A-01",
      batchNumber: "",
      expiryDate: "2027-12-31",
      boxToStrips: 10,
      stripToTablets: 10,
      pack: "10 TAB",
      purchaseUnit: "STRIP",
      quantity: 10,
      freeQuantity: 0,
      purchaseRate: 15.0,
      mrp: 25.0,
      sellingPrice: 22.0,
      gstPercent: 12,
      discountPercent: 0
    });
  };

  const handleRemoveManualItem = (idx: number) => {
    const updated = [...purchaseItems];
    updated.splice(idx, 1);
    setPurchaseItems(updated);
  };

  // Submit purchase
  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (purchaseItems.length === 0) {
      alert("Please add at least one item before saving the invoice!");
      return;
    }

    const dealer = dealers.find((d) => d.id === selectedDealerId);
    const dealerName = dealer ? dealer.name : "Generic Supplier";

    const totalAmount = purchaseItems.reduce((acc, item) => acc + item.total, 0);
    const gstTotal = purchaseItems.reduce((acc, item) => acc + (item.total * (item.gstPercent / 100)), 0);

    onAddPurchaseInvoice({
      dealerId: selectedDealerId || "dealer-generic",
      dealerName,
      invoiceNumber: invoiceNo || "GST-" + Math.floor(100000 + Math.random() * 900000),
      purchaseDate,
      items: purchaseItems,
      totalAmount,
      gstAmount: gstTotal,
      discountAmount: parseFloat(flatDiscount) || 0,
      createdByUser: "owner@clinic.com"
    });

    // Reset Form
    setSelectedDealerId("");
    setInvoiceNo("");
    setPurchaseItems([]);
    setFlatDiscount("0");
    alert("Purchase Entry Saved successfully! Stock adjusted.");
  };

  // Trigger Gemini-powered OCR Parsing API Call
  const handleOcrExtract = async () => {
    if (!ocrText.trim()) return;
    setParsing(true);
    setOcrLog("Sending document OCR buffer to Gemini 3.5 Flash Model...");
    
    try {
      const response = await fetch("/api/ocr-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceText: ocrText, fileName: "clinical_invoice.txt" })
      });

      const result = await response.json();
      if (result.success && result.extractedData) {
        setParsedDataPreview(result.extractedData);
        setOcrLog(`OCR Extraction successful via ${result.parsedVia}!`);
      } else {
        setOcrLog("Extraction failed. Grabbing fallback parser structure...");
      }
    } catch (err: any) {
      setOcrLog(`Error parsing invoice: ${err?.message || err}`);
    } finally {
      setParsing(false);
    }
  };

  const handleSaveOcrPurchase = () => {
    if (!parsedDataPreview) return;
    
    // Convert preview items into compliant format
    const formattedItems: PurchaseItem[] = parsedDataPreview.items.map((item: any) => ({
      medicineName: item.medicineName,
      genericName: item.genericName,
      brand: item.brand,
      company: item.company,
      category: (item.category as string) || "Tablets",
      rackNumber: item.rackNumber || "Rack-A",
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate,
      boxToStrips: item.boxToStrips || 10,
      stripToTablets: item.stripToTablets || 10,
      purchaseUnit: (item.purchaseUnit as "BOX" | "STRIP" | "TABLET") || "BOX",
      quantity: item.quantity,
      freeQuantity: item.freeQuantity || 0,
      purchaseRate: item.purchaseRate,
      mrp: item.mrp,
      sellingPrice: item.sellingPrice,
      gstPercent: item.gstPercent || 12,
      discountPercent: item.discountPercent || 0,
      total: item.total || (item.quantity * item.purchaseRate)
    }));

    onAddPurchaseInvoice({
      dealerId: "dealer-1", // default demo dealer
      dealerName: parsedDataPreview.dealerName || "Aman Pharma Distributors",
      invoiceNumber: parsedDataPreview.invoiceNumber || "AI-OCR-" + Date.now().toString().slice(-6),
      purchaseDate: parsedDataPreview.purchaseDate || new Date().toISOString().split("T")[0],
      items: formattedItems,
      totalAmount: parsedDataPreview.totalAmount,
      gstAmount: parsedDataPreview.gstAmount || 0,
      discountAmount: parsedDataPreview.discountAmount || 0,
      createdByUser: "owner@clinic.com"
    });

    setParsedDataPreview(null);
    alert("OCR Purchase Invoice successfully review and added to stock!");
  };

  // Simulate bulk excel mapping loader
  const handleSimulateExcelUpload = () => {
    setExcelPreviewRows([
      ["Atorvastatin 10mg", "BAT-STAT8", "2027-06-30", "200", "4.2", "8.5", "10 TAB", "20"],
      ["Vomikind Syrup", "BAT-VOM99", "2026-12-31", "15", "18.0", "35.0", "30 ML", "0"],
      ["Betadine Ointment", "BAT-BET02", "2027-04-30", "45", "35.0", "65.0", "15 GM", "5"]
    ]);
  };

  const handleSaveExcelImport = () => {
    if (excelPreviewRows.length === 0) return;
    
    // Map simulated rows to purchase entry items
    const items: PurchaseItem[] = excelPreviewRows.map((row) => ({
      medicineName: row[0],
      genericName: row[0].split(" ")[0],
      brand: row[0].split(" ")[0],
      company: "Generic",
      category: "Tablets",
      rackNumber: "A-Bulk",
      batchNumber: row[1],
      expiryDate: row[2],
      boxToStrips: 10,
      stripToTablets: 10,
      pack: row[6] || "10 TAB",
      purchaseUnit: "TABLET",
      quantity: parseInt(row[3]) || 0,
      freeQuantity: parseInt(row[7]) || 0,
      purchaseRate: parseFloat(row[4]) || 0,
      mrp: parseFloat(row[5]) || 0,
      sellingPrice: parseFloat(row[5]) || 0,
      gstPercent: 12,
      discountPercent: 0,
      total: (parseInt(row[3]) || 0) * (parseFloat(row[4]) || 0)
    }));

    onAddPurchaseInvoice({
      dealerId: "dealer-generic",
      dealerName: "Excel Bulk Upload Manager",
      invoiceNumber: "EXCEL-" + Date.now().toString().slice(-6),
      purchaseDate: new Date().toISOString().split("T")[0],
      items,
      totalAmount: items.reduce((acc, i) => acc + i.total, 0),
      gstAmount: 0,
      discountAmount: 0,
      createdByUser: "owner@clinic.com"
    });

    setExcelPreviewRows([]);
    alert(`Bulk spreadsheet imported successfully. ${items.length} medicines created and stock levels modified!`);
  };

  return (
    <div className="space-y-6" id="purchases-module-panel">
      
      {/* Sub Tabs switcher */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("MANUAL")}
          className={`px-5 py-2.5 font-bold text-xs transition duration-150 border-b-2 ${
            activeTab === "MANUAL"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          📝 Manual Purchase Ledger
        </button>
        <button
          onClick={() => setActiveTab("AI_OCR")}
          className={`px-5 py-2.5 font-bold text-xs transition duration-150 border-b-2 flex items-center gap-1.5 ${
            activeTab === "AI_OCR"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>Gemini AI PDF Invoice OCR</span>
        </button>
        <button
          onClick={() => setActiveTab("BULK_EXCEL")}
          className={`px-5 py-2.5 font-bold text-xs transition duration-150 border-b-2 flex items-center gap-1.5 ${
            activeTab === "BULK_EXCEL"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>Excel / CSV Bulk Importer</span>
        </button>
      </div>

      {/* ================= MANUAL TAB ================= */}
      {activeTab === "MANUAL" && (
        <form onSubmit={handlePurchaseSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Select Supplier Dealer</label>
              <select
                value={selectedDealerId}
                onChange={(e) => setSelectedDealerId(e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="">-- Choose Supplier Dealer --</option>
                {dealers.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Dealer Invoice Ref Number</label>
              <input
                type="text"
                required
                placeholder="e.g. GST-44910"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Purchase Booking Date</label>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Overall Scheme Flat Discount (₹)</label>
              <input
                type="number"
                step="any"
                value={flatDiscount}
                onChange={(e) => setFlatDiscount(e.target.value)}
                className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
              />
            </div>
          </div>

          {/* Item addition module */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm space-y-4">
            <h5 className="text-xs font-extrabold text-white uppercase tracking-wider">Add Invoice Medicine Line</h5>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="col-span-2 relative">
                <label className="block text-slate-400 font-semibold mb-1">Item Name (Search or Add New)</label>
                <input
                  type="text"
                  placeholder="Search existing or enter new item..."
                  value={newItem.medicineName}
                  onChange={(e) => {
                    setNewItem({ ...newItem, medicineName: e.target.value });
                    setShowItemSearch(true);
                  }}
                  onFocus={() => setShowItemSearch(true)}
                  onBlur={() => setTimeout(() => setShowItemSearch(false), 200)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
                {showItemSearch && newItem.medicineName && (
                  <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {medicines.filter(m => m.name.toLowerCase().includes(newItem.medicineName.toLowerCase())).map(m => (
                      <div
                        key={m.id}
                        className="p-2 hover:bg-slate-700 cursor-pointer text-white border-b border-slate-700/50 last:border-0 flex justify-between items-center"
                        onClick={() => {
                          setShowItemSearch(false);
                          setNewItem({
                            ...newItem,
                            medicineName: m.name,
                            genericName: m.genericName,
                            brand: m.brand,
                            company: m.company,
                            category: m.category,
                            mrp: m.mrp,
                            sellingPrice: m.sellingPrice,
                            boxToStrips: m.boxToStrips,
                            stripToTablets: m.stripToTablets,
                            gstPercent: m.gstPercent || 12,
                            purchaseRate: m.purchasePrice
                          });
                        }}
                      >
                        <div>
                           <div className="font-bold text-sm text-indigo-300">{m.name}</div>
                           <div className="text-slate-400 text-[10px]">{m.genericName} | {m.company}</div>
                        </div>
                        <div className="text-right">
                           <div className="text-emerald-400 font-mono text-xs">MRP: ₹{m.mrp}</div>
                           <div className="text-slate-400 text-[10px]">Stock: {m.currentStock}</div>
                        </div>
                      </div>
                    ))}
                    {medicines.filter(m => m.name.toLowerCase().includes(newItem.medicineName.toLowerCase())).length === 0 && (
                      <div className="p-2 text-slate-400 text-center italic text-xs">Press tab to continue with new item.</div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Generic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol"
                  value={newItem.genericName}
                  onChange={(e) => setNewItem({ ...newItem, genericName: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Brand Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dolo"
                  value={newItem.brand}
                  onChange={(e) => setNewItem({ ...newItem, brand: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                <input
                  type="text"
                  placeholder="e.g. B-1234"
                  value={newItem.batchNumber}
                  onChange={(e) => setNewItem({ ...newItem, batchNumber: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={newItem.expiryDate}
                  onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchase Unit packing</label>
                <select
                  value={newItem.purchaseUnit}
                  onChange={(e) => setNewItem({ ...newItem, purchaseUnit: e.target.value as "BOX" | "STRIP" | "TABLET" })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-semibold transition-colors"
                >
                  <option value="BOX">BOX PACKING</option>
                  <option value="STRIP">STRIP PACKING</option>
                  <option value="TABLET">TABLET PACKING</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Pack Size</label>
                <input
                  type="text"
                  placeholder="e.g. 10 TAB"
                  value={newItem.pack}
                  onChange={(e) => setNewItem({ ...newItem, pack: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                <input
                  type="number"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Scheme Free Bonus Quantity</label>
                <input
                  type="number"
                  placeholder="e.g. 10 (as in 100+10)"
                  value={newItem.freeQuantity}
                  onChange={(e) => setNewItem({ ...newItem, freeQuantity: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-emerald-400 placeholder-slate-500 rounded-lg focus:outline-none focus:border-emerald-500 font-mono animate-pulse transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Free Qty (Scheme)</label>
                <input
                  type="number"
                  value={newItem.freeQuantity}
                  onChange={(e) => setNewItem({ ...newItem, freeQuantity: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchase Rate (Rate)</label>
                <input
                  type="number"
                  step="any"
                  value={newItem.purchaseRate}
                  onChange={(e) => setNewItem({ ...newItem, purchaseRate: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Maximum Retail Price (MRP)</label>
                <input
                  type="number"
                  step="any"
                  value={newItem.mrp}
                  onChange={(e) => setNewItem({ ...newItem, mrp: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Retail Selling Price</label>
                <input
                  type="number"
                  step="any"
                  value={newItem.sellingPrice}
                  onChange={(e) => setNewItem({ ...newItem, sellingPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Scheme Disc (Sch%)</label>
                <input
                  type="number"
                  value={newItem.discountPercent}
                  onChange={(e) => setNewItem({ ...newItem, discountPercent: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">GST tax rate (%)</label>
                <input
                  type="number"
                  value={newItem.gstPercent}
                  onChange={(e) => setNewItem({ ...newItem, gstPercent: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddManualItem}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors shadow-[0_0_10px_rgba(79,70,229,0.3)]"
            >
              Add Item To Invoice Line
            </button>
          </div>

          {/* Current booking list */}
          <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden">
            <h5 className="text-xs font-bold text-slate-300 p-4 border-b border-slate-800 bg-slate-800/30">Invoice Items Queue</h5>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-800/50 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                    <th className="py-2 px-4">Medicine Item</th>
                    <th>Batch</th>
                    <th>Expiry</th>
                    <th className="text-center">Purchased Qty</th>
                    <th className="text-center text-emerald-400">Free Schemes</th>
                    <th className="text-right">Purchase Rate</th>
                    <th className="text-right">Selling/MRP</th>
                    <th className="text-right px-4">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  {purchaseItems.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-10 font-sans text-slate-500">No items added to booking list yet</td>
                    </tr>
                  ) : (
                    purchaseItems.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-sans font-bold text-white">
                          {item.medicineName} <span className="text-[10px] font-normal font-mono bg-slate-700 px-1.5 py-0.5 rounded text-slate-300 uppercase">{item.purchaseUnit}</span>
                        </td>
                        <td className="text-slate-300">{item.batchNumber}</td>
                        <td className="text-slate-300">{item.expiryDate}</td>
                        <td className="text-center font-bold text-slate-300">{item.quantity}</td>
                        <td className="text-center text-emerald-400 font-bold bg-emerald-500/10 rounded-sm">+{item.freeQuantity} free</td>
                        <td className="text-right text-slate-300">₹{item.purchaseRate.toFixed(2)}</td>
                        <td className="text-right text-slate-300">₹{item.sellingPrice.toFixed(1)} / ₹{item.mrp.toFixed(1)}</td>
                        <td className="text-right px-4 font-bold text-white">
                          ₹{item.total.toFixed(2)}
                          <button
                            type="button"
                            onClick={() => handleRemoveManualItem(index)}
                            className="ml-3 text-rose-500 hover:text-rose-400 align-middle transition-colors"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={purchaseItems.length === 0}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 disabled:shadow-none text-white font-extrabold rounded-xl text-xs transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] uppercase tracking-wide border border-transparent"
            >
              Post Dealer Purchase Invoice
            </button>
          </div>
        </form>
      )}

      {/* ================= AI OCR TAB ================= */}
      {activeTab === "AI_OCR" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* OCR text input */}
          <div className="lg:col-span-5 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between h-[550px]">
            <div className="space-y-3 flex-1 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white">Dealer PDF Invoice OCR Simulator</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded border border-slate-700">PDF Parser Engine</span>
              </div>
              <p className="text-xs text-slate-400">
                Paste raw text extracted from supplier invoice PDF/Image below. Our backend leverages Gemini Flash AI to parse names, batches, expiries, schemes and prices!
              </p>
              <textarea
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
                className="w-full flex-1 p-3 bg-slate-800 border border-slate-700 rounded-xl font-mono text-[10px] focus:outline-none focus:border-indigo-500 text-slate-300 transition-colors placeholder-slate-500"
              />
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-2 items-center justify-between">
              <span className="text-[10px] font-mono text-indigo-400 truncate max-w-[200px]">{ocrLog || "Waiting for trigger..."}</span>
              <button
                type="button"
                onClick={handleOcrExtract}
                disabled={parsing || !ocrText.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 text-white font-bold rounded-xl text-xs transition-colors shadow-[0_0_10px_rgba(79,70,229,0.3)] flex items-center gap-1.5 border border-transparent"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${parsing ? "animate-spin" : ""}`} />
                <span>Run Gemini AI OCR Parser</span>
              </button>
            </div>
          </div>

          {/* Parsed review panel */}
          <div className="lg:col-span-7 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm min-h-[550px] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-white">OCR Extraction Review Grid</span>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>

              {!parsedDataPreview ? (
                <div className="flex flex-col items-center justify-center py-28 text-center text-slate-500">
                  <Upload className="w-12 h-12 text-slate-700 mb-2" />
                  <span className="text-xs font-semibold text-slate-400">No OCR Extracted Fields Loaded</span>
                  <p className="text-[11px] text-slate-500 max-w-[280px] mt-1">
                    Paste the sample medicine invoice text in the left panel, and click "Run Gemini AI OCR Parser" to parse.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* metadata review */}
                  <div className="grid grid-cols-3 gap-3 bg-slate-800/40 p-3 rounded-lg border border-slate-700 text-[11px] font-mono text-slate-400">
                    <div>Dealer: <strong className="text-slate-200">{parsedDataPreview.dealerName}</strong></div>
                    <div>Inv Ref: <strong className="text-slate-200">{parsedDataPreview.invoiceNumber}</strong></div>
                    <div>Date: <strong className="text-slate-200">{parsedDataPreview.purchaseDate}</strong></div>
                    <div>Total Amount: <strong className="text-emerald-400">₹{parsedDataPreview.totalAmount}</strong></div>
                    <div>GST: <strong className="text-slate-200">₹{parsedDataPreview.gstAmount || 0}</strong></div>
                    <div>Discount: <strong className="text-slate-200">₹{parsedDataPreview.discountAmount || 0}</strong></div>
                  </div>

                  {/* items list */}
                  <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 text-[11px]">
                    {parsedDataPreview.items.map((item: any, idx: number) => (
                      <div key={idx} className="bg-slate-800/40 p-2.5 rounded border border-slate-700 space-y-1 transition-colors hover:bg-slate-800/60">
                        <div className="flex justify-between font-bold text-white">
                          <span>{idx+1}. {item.medicineName}</span>
                          <div className="flex gap-3 items-center">
                            <span className="text-emerald-400">₹{item.total || (item.quantity * item.purchaseRate)}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditImportType("OCR");
                                setEditImportIdx(idx);
                                setEditImportData({ ...item });
                              }}
                              className="text-slate-400 hover:text-indigo-400"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5 text-[10px] text-slate-400 font-mono">
                          <span>Batch: <strong className="text-slate-300">{item.batchNumber}</strong></span>
                          <span>Exp: <strong className="text-slate-300">{item.expiryDate}</strong></span>
                          <span>Pack: <strong className="text-slate-300">{item.pack}</strong></span>
                          <span>Qty: <strong className="text-slate-300">{item.quantity} + {item.freeQuantity || 0} free</strong></span>
                          <span>Cost: <strong className="text-slate-300">₹{item.purchaseRate}</strong></span>
                          <span>MRP: <strong className="text-slate-300">₹{item.mrp}</strong></span>
                          <span>Selling: <strong className="text-slate-300">₹{item.sellingPrice}</strong></span>
                          <span>GST: <strong className="text-slate-300">{item.gstPercent}%</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {parsedDataPreview && (
              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveOcrPurchase}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-colors shadow-[0_0_10px_rgba(16,185,129,0.3)] flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Import Stock Levels</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= BULK EXCEL TAB ================= */}
      {activeTab === "BULK_EXCEL" && (
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-sm space-y-6 text-xs">
          <div className="space-y-1">
            <h5 className="text-sm font-bold text-white">Bulk Stock Importer Spreadsheet (.xlsx / .csv)</h5>
            <p className="text-slate-400 text-xs">
              Directly map column headers from any clinical stock spreadsheet to import thousands of records.
            </p>
          </div>

          {/* simulation trigger file selection */}
          {excelPreviewRows.length === 0 ? (
            <div className="border-2 border-dashed border-slate-700 rounded-xl p-12 text-center text-slate-500 space-y-4">
              <div className="inline-flex p-3 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <h5 className="font-bold text-white">Drag and drop spreadsheet to import</h5>
                <p className="text-[11px] text-slate-400 mt-0.5">Supports Microsoft Excel (.xlsx) or Comma Separated (.csv)</p>
              </div>
              <button
                type="button"
                onClick={handleSimulateExcelUpload}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors shadow-[0_0_10px_rgba(79,70,229,0.3)]"
              >
                Upload Excel Sheet
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mapper setup */}
              <div className="bg-slate-800/40 p-4 rounded-lg border border-slate-700 grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-[10px]">
                {Object.keys(mappedColumns).map((field) => (
                  <div key={field} className="flex justify-between items-center bg-slate-900 p-2 rounded border border-slate-700">
                    <span className="text-slate-400 font-bold uppercase">{field}:</span>
                    <span className="text-indigo-400 font-bold">Mapped Col #{mappedColumns[field]}</span>
                  </div>
                ))}
              </div>

              {/* parsed rows preview */}
              <div className="overflow-x-auto border border-slate-700 rounded-lg">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead>
                    <tr className="bg-slate-800/50 text-slate-400 font-bold">
                      <th className="p-2">Item Name</th>
                      <th>Batch ID</th>
                      <th>Expiry</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Cost Rate</th>
                      <th className="text-right p-2">Retail Selling</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {excelPreviewRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-2 font-sans font-bold text-white">{row[0]}</td>
                        <td className="text-slate-300">{row[1]}</td>
                        <td className="text-slate-300">{row[2]}</td>
                        <td className="text-right font-bold text-slate-200">{row[3]}</td>
                        <td className="text-right text-slate-300">₹{row[4]}</td>
                        <td className="text-right p-2 font-bold text-emerald-400">₹{row[5]}</td>
                        <td className="text-center p-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditImportType("EXCEL");
                              setEditImportIdx(idx);
                              setEditImportData({
                                medicineName: row[0],
                                batchNumber: row[1],
                                expiryDate: row[2],
                                quantity: parseInt(row[3]) || 0,
                                purchaseRate: parseFloat(row[4]) || 0,
                                sellingPrice: parseFloat(row[5]) || 0
                              });
                            }}
                            className="text-slate-400 hover:text-indigo-400"
                          >
                            <Edit3 className="w-4 h-4 mx-auto" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setExcelPreviewRows([])}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Clear Sheet
                </button>
                <button
                  type="button"
                  onClick={handleSaveExcelImport}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)] transition-colors"
                >
                  Verify & Import All Rows
                </button>
              </div>
            </div>
          )}
        </div>
      )}



      {editImportType && editImportData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60] text-xs overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-lg font-bold text-white mb-6">Verify & Edit Imported Medicine</h4>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              if (editImportType === "OCR") {
                const newItems = [...parsedDataPreview.items];
                newItems[editImportIdx] = editImportData;
                setParsedDataPreview({ ...parsedDataPreview, items: newItems });
              } else if (editImportType === "EXCEL") {
                const newRows = [...excelPreviewRows];
                newRows[editImportIdx] = [
                  editImportData.medicineName,
                  editImportData.batchNumber,
                  editImportData.expiryDate,
                  editImportData.quantity.toString(),
                  editImportData.purchaseRate.toString(),
                  editImportData.sellingPrice.toString(),
                  editImportData.pack,
                  editImportData.freeQuantity.toString()
                ];
                setExcelPreviewRows(newRows);
              }
              setEditImportType(null);
            }} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-slate-400 font-semibold mb-1">Medicine Name</label>
                  <input
                    type="text" required
                    value={editImportData.medicineName || ""}
                    onChange={(e) => {
                      setEditImportData({ ...editImportData, medicineName: e.target.value });
                      setShowEditItemSearch(true);
                    }}
                    onFocus={() => setShowEditItemSearch(true)}
                    onBlur={() => setTimeout(() => setShowEditItemSearch(false), 200)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  {showEditItemSearch && editImportData.medicineName && (
                    <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                      {medicines.filter(m => m.name.toLowerCase().includes(editImportData.medicineName.toLowerCase())).map(m => (
                        <div
                          key={m.id}
                          className="p-2 hover:bg-slate-700 cursor-pointer text-white border-b border-slate-700/50 last:border-0 flex justify-between items-center"
                          onClick={() => {
                            setShowEditItemSearch(false);
                            setEditImportData({
                              ...editImportData,
                              medicineName: m.name,
                              genericName: m.genericName,
                              brand: m.brand,
                              company: m.company,
                              category: m.category,
                              mrp: m.mrp,
                              sellingPrice: m.sellingPrice,
                              boxToStrips: m.boxToStrips,
                              stripToTablets: m.stripToTablets,
                              gstPercent: m.gstPercent || 12,
                              purchaseRate: m.purchasePrice
                            });
                          }}
                        >
                          <div>
                             <div className="font-bold text-sm text-indigo-300">{m.name}</div>
                             <div className="text-slate-400 text-[10px]">{m.genericName} | {m.company}</div>
                          </div>
                          <div className="text-right">
                             <div className="text-emerald-400 font-mono text-xs">MRP: ₹{m.mrp}</div>
                             <div className="text-slate-400 text-[10px]">Stock: {m.currentStock}</div>
                          </div>
                        </div>
                      ))}
                      {medicines.filter(m => m.name.toLowerCase().includes(editImportData.medicineName.toLowerCase())).length === 0 && (
                        <div className="p-2 text-slate-400 text-center italic text-xs">Press tab to continue with new item.</div>
                      )}
                    </div>
                  )}
                  <p className="mt-1 text-[10px] text-slate-400">Search existing to auto-fill details, or type a new name.</p>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editImportData.batchNumber || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, batchNumber: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-4">
                 <div>
                  <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                  <input
                    type="number" required
                    value={editImportData.quantity || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Rate (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editImportData.purchaseRate || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, purchaseRate: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editImportData.sellingPrice || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditImportType(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Verified Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewPurchase && viewingPurchase && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">View Purchase Invoice - {viewingPurchase.invoiceNumber}</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-300 border-b border-slate-800 pb-2">
                <span>Dealer: <strong className="text-white">{viewingPurchase.dealerName}</strong></span>
                <span>Date: {new Date(viewingPurchase.purchaseDate).toLocaleString()}</span>
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-6 font-bold text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <div className="col-span-2">Item Name</div>
                  <div className="text-right">Qty</div>
                  <div className="text-right">Free</div>
                  <div className="text-right">Rate</div>
                  <div className="text-right">Total</div>
                </div>
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {viewingPurchase.items.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-6 text-slate-300">
                      <div className="col-span-2">{item.medicineName}</div>
                      <div className="text-right">{item.quantity} {item.purchaseUnit}</div>
                      <div className="text-right">{item.freeQuantity}</div>
                      <div className="text-right font-mono">₹{item.purchaseRate.toFixed(2)}</div>
                      <div className="text-right font-mono text-emerald-400">₹{item.total.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2 grid grid-cols-2 text-slate-300 gap-2">
                <div className="text-right col-span-2 grid grid-cols-4">
                  <div className="col-span-3">Base Total:</div><div className="font-mono">₹{viewingPurchase.totalAmount.toFixed(2)}</div>
                  <div className="col-span-3">GST:</div><div className="font-mono">₹{viewingPurchase.gstAmount.toFixed(2)}</div>
                  <div className="col-span-3">Discount:</div><div className="font-mono">₹{viewingPurchase.discountAmount.toFixed(2)}</div>
                  <div className="col-span-3 font-bold">Grand Total:</div><div className="font-mono font-bold text-emerald-400">₹{(viewingPurchase.totalAmount + viewingPurchase.gstAmount - viewingPurchase.discountAmount).toFixed(2)}</div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowViewPurchase(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditPurchase && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Purchase Invoice</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdatePurchaseInvoice && editingPurchase.id) {
                onUpdatePurchaseInvoice(editingPurchase.id, {
                  invoiceNumber: editingPurchase.invoiceNumber,
                  totalAmount: parseFloat(editingPurchase.totalAmount) || 0,
                  gstAmount: parseFloat(editingPurchase.gstAmount) || 0,
                  discountAmount: parseFloat(editingPurchase.discountAmount) || 0
                });
              }
              setShowEditPurchase(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Invoice Number</label>
                <input
                  type="text"
                  required
                  value={editingPurchase.invoiceNumber || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, invoiceNumber: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.totalAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, totalAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">GST Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.gstAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, gstAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Discount Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.discountAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, discountAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditPurchase(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
