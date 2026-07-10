/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Bill, Medicine, Patient} from "../types";
import { ShoppingCart, Plus, Minus, Trash2, Printer, Share2, Search, User, AlertCircle, Sparkles, Check, CheckCircle2, ChevronRight } from "lucide-react";

interface BillingSystemProps {
  medicineGroups?: string[];
  onUpdateMedicineGroups?: (groups: string[]) => void;
  clinicSettings?: { name: string, phone: string, address?: string };
  medicines: Medicine[];
  patients: Patient[];
  bills: Bill[];
  activePatientFromRedirect: Patient | null;
  onClearRedirect: () => void;
  onAddBill: (billData: Omit<Bill, "id" | "billNumber" | "dateTime" | "createdByDevice" | "createdByUser" | "createdAt" | "updatedAt" | "isDeleted">) => void;
  onInstantCreateMedicine: (medicineData: Omit<Medicine, "id" | "currentStock" | "createdAt" | "updatedAt" | "isDeleted"> & { initialStock: number }) => void;
  activeDeviceName: string;
  activeUserEmail: string;
}

export default function BillingSystem({
  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],
  clinicSettings = { name: "Aman Medical Store & Clinic", phone: "9876543210", address: "12, Ring Road Commercial Complex, Indore (M.P)" },
  medicines,
  patients,
  bills,
  activePatientFromRedirect,
  onClearRedirect,
  onAddBill,
  onInstantCreateMedicine,
  activeDeviceName,
  activeUserEmail
}: BillingSystemProps) {
  // POS Cart State
  const [cart, setCart] = useState<{
    medicine: Medicine;
    soldUnitType: "BOX" | "STRIP" | "TABLET";
    quantity: number;
    discountPercent: number;
  }[]>([]);

  // Customer State
  const [isCounterSale, setIsCounterSale] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [counterCustomerName, setCounterCustomerName] = useState("Walk-In Customer");
  const [counterCustomerMobile, setCounterCustomerMobile] = useState("9999999999");

  // Transaction State
  const [paymentMode, setPaymentMode] = useState<"CASH" | "CREDIT">("CASH");
  const [discountAmount, setDiscountAmount] = useState("0");
    const [paidAmount, setPaidAmount] = useState("");

  // Search State
  const [medSearchQuery, setMedSearchQuery] = useState("");

  // Dynamic Medicine creation state
  const [showInstantMedModal, setShowInstantMedModal] = useState(false);
  const [instantMed, setInstantMed] = useState({
    name: "",
    genericName: "",
    brand: "",
    company: "",
    batchNumber: "B-" + Math.floor(100000 + Math.random() * 900000),
    expiryDate: "2027-12-31",
    purchasePrice: 10,
    mrp: 18,
    sellingPrice: 15,
    gstPercent: 0,
    rackNumber: "POS-Shelf",
    category: "Tablets",
    boxToStrips: 10,
    stripToTablets: 10,
    initialStock: 100,
    minimumStock: 10
  });

  // Print Invoice Modal State
  
const GREETINGS = [
  "Dear {name}, your medical bill No: {billNo} amounting to Rs. {amount} is generated. Wish you good health!",
  "Hello {name}, thank you for visiting {clinic}. Your bill No: {billNo} for Rs. {amount} is ready.",
  "Hi {name}, we hope you feel better soon! Your bill {billNo} for Rs. {amount} has been processed at {clinic}.",
  "Dear {name}, attached is the summary for bill {billNo} (Rs. {amount}). Thank you for trusting {clinic}.",
  "Greetings {name}! Your medicine purchase of Rs. {amount} is confirmed (Bill: {billNo}). Take care!",
  "Hello {name}. Your invoice {billNo} for Rs. {amount} has been recorded at {clinic}. Wishing you a speedy recovery.",
  "Dear {name}, your total bill amount is Rs. {amount} (Invoice {billNo}). Thank you for choosing {clinic}.",
  "Hi {name}! Your medicine bill {billNo} of Rs. {amount} is successfully generated. Have a healthy day ahead!",
  "Hello {name}, please find your bill details for Rs. {amount} (Bill: {billNo}). Thank you for visiting {clinic}.",
  "Dear {name}, this is a confirmation for your bill {billNo} of Rs. {amount}. Get well soon!"
];

  const [invoiceToPrint, setInvoiceToPrint] = useState<Bill | null>(null);
  const [selectedGreeting, setSelectedGreeting] = useState(0);

  // Handle patient redirect from clinical profile
  useEffect(() => {
    if (activePatientFromRedirect) {
      setIsCounterSale(false);
      setSelectedPatientId(activePatientFromRedirect.id);
      onClearRedirect();
    }
  }, [activePatientFromRedirect]);

  // Calculations helper for multi-unit conversion
  // Returns number of lowest units (tablets) for a specific sale selection
  const getLowestUnitsQuantity = (med: Medicine, unitType: "BOX" | "STRIP" | "TABLET", quantity: number) => {
    if (unitType === "TABLET") return quantity;
    if (unitType === "STRIP") return quantity * med.stripToTablets;
    if (unitType === "BOX") return quantity * med.boxToStrips * med.stripToTablets;
    return quantity;
  };

  // Price corresponding to packing selection
  const getPriceForUnitType = (med: Medicine, unitType: "BOX" | "STRIP" | "TABLET") => {
    if (unitType === "TABLET") return med.sellingPrice;
    if (unitType === "STRIP") return med.sellingPrice * med.stripToTablets;
    if (unitType === "BOX") return med.sellingPrice * med.stripToTablets * med.boxToStrips;
    return med.sellingPrice;
  };

  const getMRPForUnitType = (med: Medicine, unitType: "BOX" | "STRIP" | "TABLET") => {
    if (unitType === "TABLET") return med.mrp;
    if (unitType === "STRIP") return med.mrp * med.stripToTablets;
    if (unitType === "BOX") return med.mrp * med.stripToTablets * med.boxToStrips;
    return med.mrp;
  };

  // Add to cart
  const handleAddToCart = (med: Medicine, unit: "BOX" | "STRIP" | "TABLET" = "TABLET") => {
    const existingIndex = cart.findIndex((item) => item.medicine.id === med.id && item.soldUnitType === unit);

    if (existingIndex >= 0) {
      const currentQty = cart[existingIndex].quantity;
      const proposedQty = currentQty + 1;
      const lowestUnitCount = getLowestUnitsQuantity(med, unit, proposedQty);

      if (lowestUnitCount > med.currentStock) {
        alert(`Insufficient Stock! Available: ${med.currentStock} lowest units (tablets). Requested: ${lowestUnitCount}`);
        return;
      }

      const updated = [...cart];
      updated[existingIndex].quantity = proposedQty;
      setCart(updated);
    } else {
      const lowestUnitCount = getLowestUnitsQuantity(med, unit, 1);
      if (lowestUnitCount > med.currentStock) {
        alert(`Insufficient Stock! Available: ${med.currentStock} lowest units (tablets).`);
        return;
      }
      setCart([...cart, { medicine: med, soldUnitType: unit, quantity: 1, discountPercent: 0 }]);
    }
  };

  const handleUpdateCartQty = (index: number, delta: number) => {
    const item = cart[index];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      const updated = [...cart];
      updated.splice(index, 1);
      setCart(updated);
      return;
    }

    const lowestUnitCount = getLowestUnitsQuantity(item.medicine, item.soldUnitType, newQty);
    if (lowestUnitCount > item.medicine.currentStock) {
      alert(`Cannot add more. Insufficient Stock! Max available: ${item.medicine.currentStock} lowest units.`);
      return;
    }

    const updated = [...cart];
    updated[index].quantity = newQty;
    setCart(updated);
  };

  const handleUpdateCartDiscount = (index: number, disc: number) => {
    if (disc < 0 || disc > 100) return;
    const updated = [...cart];
    updated[index].discountPercent = disc;
    setCart(updated);
  };

  const handleRemoveFromCart = (index: number) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

// Cart math
  let rawTotalGst = 0;
  const cartSubtotal = cart.reduce((acc, item) => {
    const price = getPriceForUnitType(item.medicine, item.soldUnitType);
    const itemSubtotal = price * item.quantity;
    const itemDiscount = itemSubtotal * (item.discountPercent / 100);
    const finalItemPrice = itemSubtotal - itemDiscount; // inclusive of GST

    const gstP = item.medicine.gstPercent || 0;
    const taxableValue = finalItemPrice / (1 + (gstP / 100));
    rawTotalGst += (finalItemPrice - taxableValue);

    return acc + finalItemPrice;
  }, 0);

  const flatDiscount = parseFloat(discountAmount) || 0;
  const effectiveRatio = cartSubtotal > 0 ? Math.max(0, (cartSubtotal - flatDiscount) / cartSubtotal) : 1;
  const computedTax = rawTotalGst * effectiveRatio; // This is now extracted GST, not added
  const cartTotal = Math.max(0, cartSubtotal - flatDiscount);

  // Auto-fill paid amount
  useEffect(() => {
    if (paymentMode === "CASH") {
      setPaidAmount(cartTotal.toFixed(2));
    } else {
      setPaidAmount("0");
    }
  }, [cartTotal, paymentMode]);

  // Submit invoice transaction
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let patientName = counterCustomerName;
    let patientMobile = counterCustomerMobile;
    let patientId: string | undefined = undefined;

    if (!isCounterSale) {
      const found = patients.find((p) => p.id === selectedPatientId);
      if (!found) {
        alert("Please select a registered patient profile!");
        return;
      }
      patientId = found.id;
      patientName = found.name;
      patientMobile = found.mobile;
    }

    const paidVal = parseFloat(paidAmount) || 0;
    const dueVal = paymentMode === "CREDIT" ? Math.max(0, cartTotal - paidVal) : 0;

    const billItems = cart.map((item) => {
      const lowestUnitQty = getLowestUnitsQuantity(item.medicine, item.soldUnitType, item.quantity);
      const price = getPriceForUnitType(item.medicine, item.soldUnitType);
      const mrp = getMRPForUnitType(item.medicine, item.soldUnitType);
      const itemSubtotal = price * item.quantity;
      const discountAmount = itemSubtotal * (item.discountPercent / 100);
      const finalPrice = itemSubtotal - discountAmount;
      const gstP = item.medicine.gstPercent || 0;
      const taxVal = finalPrice / (1 + (gstP / 100));
      const gstA = finalPrice - taxVal;

      return {
        medicineId: item.medicine.id,
        name: item.medicine.name,
        batchNumber: item.medicine.batchNumber,
        expiryDate: item.medicine.expiryDate,
        soldUnitType: item.soldUnitType,
        quantitySold: item.quantity,
        lowestUnitQuantity: lowestUnitQty,
        pricePerUnit: price,
        mrpPerUnit: mrp,
        discountPercent: item.discountPercent,
        gstPercent: gstP,
        gstAmount: gstA * effectiveRatio,
        total: finalPrice
      };
    });

    const billData = {
      patientId,
      patientName,
      patientMobile,
      items: billItems,
      subtotal: cartSubtotal,
      discount: flatDiscount,
      tax: computedTax,
      totalAmount: cartTotal,
      paymentMode,
      paidAmount: paidVal,
      dueAmount: dueVal
    };

    onAddBill(billData);
    
    // Simulate invoice printed trigger
    // Reconstruct bill object to open receipt modal instantly
    const simulatedBill: Bill = {
      id: "bill-" + Date.now(),
      billNumber: "BL-" + Math.floor(100000 + Math.random() * 900000),
      dateTime: new Date().toISOString(),
      ...billData,
      createdByDevice: activeDeviceName,
      createdByUser: activeUserEmail,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };

    setInvoiceToPrint(simulatedBill);
    setCart([]);
    setDiscountAmount("0");
  };

  const handleInstantMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInstantCreateMedicine(instantMed);
    setShowInstantMedModal(false);
  };

  // Medicine directory lookup filtering
  const activeMeds = medicines.filter((m) => !m.isDeleted);
  const filteredMeds = activeMeds.filter(
    (m) =>
      m.name.toLowerCase().includes(medSearchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(medSearchQuery.toLowerCase()) ||
      m.brand.toLowerCase().includes(medSearchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="billing-system-pos">
      
      {/* LEFT POS: Catalog & Medicine Quick Finder */}
      <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col h-[700px]">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
            <ShoppingCart className="w-4 h-4 text-indigo-400" /> POS Pharmacy Dispensing
          </h4>
          <button
            onClick={() => setShowInstantMedModal(true)}
            className="px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Instant Create Medicine</span>
          </button>
        </div>

        {/* Catalog Search */}
        <div className="relative mb-3.5">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search medicine brand, generic composition or batch..."
            value={medSearchQuery}
            onChange={(e) => setMedSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 text-white rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Medicines Catalog list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredMeds.length === 0 ? (
            <div className="text-center text-slate-500 py-24 text-xs">
              No matching medicines found in catalog. Create one instantly!
            </div>
          ) : (
            filteredMeds.map((med) => {
              const isLowStock = med.currentStock <= med.minimumStock;
              return (
                <div
                  key={med.id}
                  className="p-3.5 bg-slate-800/30 hover:bg-slate-800/70 rounded-xl border border-slate-700 flex flex-wrap justify-between items-center gap-4 transition-colors text-xs"
                >
                  <div className="space-y-1 max-w-[60%]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-[13px]">{med.name}</span>
                      <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded-full font-mono font-medium border border-slate-600">
                        {med.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate font-mono">Composition: {med.genericName}</p>
                    <div className="flex gap-3 text-[10px] text-slate-500 font-mono">
                      <span>Batch: <strong className="text-slate-300">{med.batchNumber}</strong></span>
                      <span>Exp: <strong className="text-slate-300">{med.expiryDate}</strong></span>
                      <span>Rack: <strong className="text-slate-300">{med.rackNumber || "Shelf"}</strong></span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1 shrink-0">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium mr-1.5">Stock:</span>
                      <span className={`font-mono font-bold ${isLowStock ? "text-rose-400 animate-pulse" : "text-emerald-400"}`}>
                        {med.currentStock} tablets
                      </span>
                    </div>

                    <div className="flex gap-1 mt-1.5">
                      <button
                        onClick={() => handleAddToCart(med, "TABLET")}
                        disabled={med.currentStock <= 0}
                        className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 text-white font-bold rounded text-[10px] transition-colors border border-transparent"
                      >
                        + Tablet (₹{med.sellingPrice})
                      </button>
                      {med.stripToTablets > 1 && (
                        <button
                          onClick={() => handleAddToCart(med, "STRIP")}
                          disabled={med.currentStock < med.stripToTablets}
                          className="px-2 py-1 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 text-white font-bold rounded text-[10px] transition-colors border border-transparent"
                        >
                          + Strip (x{med.stripToTablets})
                        </button>
                      )}
                      {med.boxToStrips > 1 && (
                        <button
                          onClick={() => handleAddToCart(med, "BOX")}
                          disabled={med.currentStock < (med.stripToTablets * med.boxToStrips)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 text-white font-bold rounded text-[10px] transition-colors border border-transparent"
                        >
                          + Box
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT POS: Active Checkout Cart */}
      <form onSubmit={handleCheckoutSubmit} className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col h-[700px]">
        <div className="border-b border-slate-800 pb-2.5 mb-3">
          <h4 className="font-extrabold text-white text-sm">Dispensing Basket</h4>
          <span className="text-[10px] text-slate-400 font-mono">Check items and discounts before posting receipt</span>
        </div>

        {/* Customer Select Option */}
        <div className="space-y-3 bg-slate-800/30 p-3.5 rounded-xl border border-slate-700 text-xs mb-4">
          <div className="flex gap-3">
            <label className="flex items-center gap-1.5 font-semibold text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="customerType"
                checked={isCounterSale}
                onChange={() => setIsCounterSale(true)}
                className="text-indigo-600 bg-slate-800 border-slate-600 focus:ring-0 focus:ring-offset-0"
              />
              <span>Walk-In Customer</span>
            </label>
            <label className="flex items-center gap-1.5 font-semibold text-slate-300 cursor-pointer">
              <input
                type="radio"
                name="customerType"
                checked={!isCounterSale}
                onChange={() => setIsCounterSale(false)}
                className="text-indigo-600 bg-slate-800 border-slate-600 focus:ring-0 focus:ring-offset-0"
              />
              <span>Registered Patient</span>
            </label>
          </div>

          {isCounterSale ? (
            <div className="grid grid-cols-2 gap-2 mt-1">
              <input
                type="text"
                required
                placeholder="Walk-In Customer Name"
                value={counterCustomerName}
                onChange={(e) => setCounterCustomerName(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 text-xs placeholder-slate-500"
              />
              <input
                type="tel"
                required
                placeholder="Mobile contact"
                value={counterCustomerMobile}
                onChange={(e) => setCounterCustomerMobile(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 font-mono text-xs placeholder-slate-500"
              />
            </div>
          ) : (
            <div className="mt-1">
              <select
                required
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 text-xs"
              >
                <option value="">-- Choose Registered Patient Profile --</option>
                {patients.filter(p => !p.isDeleted).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.mobile}) - Bal: ₹{p.outstandingDue}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Cart items list scroll */}
        <div className="flex-1 overflow-y-auto space-y-2 mb-4 border-b border-slate-800 pr-1">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 text-xs">
              <ShoppingCart className="w-12 h-12 text-slate-700 mb-2" />
              <span>Dispensing basket is empty</span>
            </div>
          ) : (
            cart.map((item, index) => {
              const price = getPriceForUnitType(item.medicine, item.soldUnitType);
              const itemTotal = price * item.quantity;
              const discAmount = itemTotal * (item.discountPercent / 100);
              const finalTotal = itemTotal - discAmount;

              return (
                <div key={`${item.medicine.id}-${item.soldUnitType}`} className="flex justify-between items-center bg-slate-800/40 p-2.5 rounded-lg border border-slate-700 text-xs">
                  <div className="space-y-0.5 max-w-[65%]">
                    <span className="font-bold text-white block truncate">{item.medicine.name}</span>
                    <span className="text-[10px] text-indigo-400 block uppercase font-bold tracking-wide">
                      {item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)} | GST: {item.medicine.gstPercent || 0}% - ₹{((finalTotal) - (finalTotal / (1 + ((item.medicine.gstPercent || 0) / 100)))).toFixed(2)})
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center border border-slate-600 bg-slate-900 rounded overflow-hidden">
                      <button type="button" onClick={() => handleUpdateCartQty(index, -1)} className="p-1 hover:bg-slate-800 text-slate-400 transition-colors"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="px-2 font-mono font-bold text-white">{item.quantity}</span>
                      <button type="button" onClick={() => handleUpdateCartQty(index, 1)} className="p-1 hover:bg-slate-800 text-slate-400 transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <span className="font-bold block font-mono text-emerald-400">₹{finalTotal.toFixed(2)}</span>
                      {/* item discount input */}
                      <input
                        type="number"
                        placeholder="0% Disc"
                        value={item.discountPercent || ""}
                        onChange={(e) => handleUpdateCartDiscount(index, parseInt(e.target.value) || 0)}
                        className="w-12 text-[10px] font-mono px-1 border border-slate-600 bg-slate-800 text-white placeholder-slate-500 rounded text-center focus:outline-none focus:border-indigo-500 mt-1"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bill calculation grid footer */}
        <div className="space-y-2 bg-slate-800/30 p-3.5 rounded-xl border border-slate-700 text-xs mb-3.5">
          <div className="flex justify-between items-center text-slate-400">
            <span>Subtotal:</span>
            <span className="font-mono font-bold text-slate-200">₹{cartSubtotal.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-700 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Flat Discount (₹):</span>
              <input
                type="number"
                step="any"
                placeholder="₹0"
                value={discountAmount || ""}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-16 px-1.5 py-0.5 bg-slate-900 border border-slate-600 text-white placeholder-slate-500 rounded font-mono text-right text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Included GST:</span>
              <span className="text-white font-mono text-xs">₹{computedTax.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-slate-700 pt-2 text-sm font-black text-white">
            <span>Total Payable Invoice:</span>
            <span className="font-mono text-base text-indigo-400">₹{cartTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment mode & submit */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPaymentMode("CASH")}
              className={`flex-1 py-2 rounded-xl font-bold border text-xs text-center transition-colors ${
                paymentMode === "CASH"
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600"
              }`}
            >
              Cash Payment (Full paid)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMode("CREDIT")}
              className={`flex-1 py-2 rounded-xl font-bold border text-xs text-center transition-colors ${
                paymentMode === "CREDIT"
                  ? "border-rose-500 bg-rose-500/10 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]"
                  : "border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600"
              }`}
            >
              Credit (Post to Udhar Due)
            </button>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 disabled:shadow-none text-white font-extrabold rounded-xl text-xs transition-colors shadow-[0_0_15px_rgba(79,70,229,0.3)] uppercase tracking-wider"
          >
            Post POS Bill & Print Receipt
          </button>
        </div>
      </form>

      {/* MODAL 1: Dynamic Instant Medicine Creation */}
      {showInstantMedModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-700 shadow-2xl">
            <h4 className="text-base font-bold text-white mb-4">Instant Catalogue Medicine Creator</h4>
            <form onSubmit={handleInstantMedSubmit} className="grid grid-cols-2 gap-4 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-400 font-semibold mb-1">Item Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 650mg"
                  value={instantMed.name}
                  onChange={(e) => setInstantMed({ ...instantMed, name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Generic Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol"
                  value={instantMed.genericName}
                  onChange={(e) => setInstantMed({ ...instantMed, genericName: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Category Group</label>
                <select
                  value={instantMed.category}
                  onChange={(e) => setInstantMed({ ...instantMed, category: e.target.value as string })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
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
                  value={instantMed.batchNumber}
                  onChange={(e) => setInstantMed({ ...instantMed, batchNumber: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={instantMed.expiryDate}
                  onChange={(e) => setInstantMed({ ...instantMed, expiryDate: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Rack / Shelf Number</label>
                <input
                  type="text"
                  placeholder="Shelf A-04"
                  value={instantMed.rackNumber}
                  onChange={(e) => setInstantMed({ ...instantMed, rackNumber: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Initial Stock (lowest unit)</label>
                <input
                  type="number"
                  required
                  value={instantMed.initialStock}
                  onChange={(e) => setInstantMed({ ...instantMed, initialStock: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>

              <div className="col-span-2 border-t border-slate-800 pt-2.5 grid grid-cols-3 gap-2 mt-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Rate</label>
                  <input
                    type="number"
                    step="any"
                    value={instantMed.purchasePrice}
                    onChange={(e) => setInstantMed({ ...instantMed, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">MRP</label>
                  <input
                    type="number"
                    step="any"
                    value={instantMed.mrp}
                    onChange={(e) => setInstantMed({ ...instantMed, mrp: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price</label>
                  <input
                    type="number"
                    step="any"
                    value={instantMed.sellingPrice}
                    onChange={(e) => setInstantMed({ ...instantMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="mt-2">
                <label className="block text-slate-400 font-semibold mb-1">GST Tax Rate (%)</label>
                <input
                  type="number"
                  value={instantMed.gstPercent}
                  onChange={(e) => setInstantMed({ ...instantMed, gstPercent: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button
                  type="button"
                  onClick={() => setShowInstantMedModal(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(79,70,229,0.3)] transition-colors"
                >
                  Save & Add To POS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Receipt Preview & Printing */}
      {invoiceToPrint && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-700 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Invoice Generated Successfully
              </h4>
              <button
                onClick={() => setInvoiceToPrint(null)}
                className="text-slate-400 hover:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Printable Invoice Container - Keep this light themed for printing */}
            <div className="flex-1 overflow-y-auto p-4 border border-slate-300 bg-white rounded-xl space-y-4 text-[11px] font-sans text-slate-900" id="receipt-print-area">
              <div className="text-center space-y-1">
                <h3 className="text-base font-black text-black uppercase">{clinicSettings.name}</h3>
                <p className="text-[10px] text-slate-500">{clinicSettings.address || "12, Ring Road Commercial Complex, Indore (M.P)"}</p>
                <p className="text-[10px] font-mono">DL No: DL-20B-789456 | GSTIN: 23AABCA1234F1Z0</p>
                <p className="text-[10px] font-mono">Contact: +91 98765 43210</p>
              </div>

              <div className="border-t border-b border-slate-200 py-2 grid grid-cols-2 gap-y-1 text-[10px] font-mono">
                <div>Bill No: <strong className="text-slate-900">{invoiceToPrint.billNumber}</strong></div>
                <div className="text-right">Date: {new Date(invoiceToPrint.dateTime).toLocaleString()}</div>
                <div>Patient: <strong className="text-slate-900">{invoiceToPrint.patientName}</strong></div>
                <div className="text-right">Mob: {invoiceToPrint.patientMobile}</div>
                <div>Device: <span className="text-slate-500">{invoiceToPrint.createdByDevice}</span></div>
                <div className="text-right">Mode: <strong className="text-slate-900">{invoiceToPrint.paymentMode}</strong></div>
              </div>

              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase font-mono">
                    <th className="py-1">Medicine Name (Batch)</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Unit</th>
                    <th className="text-right">Rate</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {invoiceToPrint.items.map((item) => (
                    <tr key={item.medicineId + item.soldUnitType}>
                      <td className="py-1.5">
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <span className="text-[9px] text-slate-400 block">Batch: {item.batchNumber} (Exp: {item.expiryDate})</span>
                        {(item.gstAmount || 0) > 0 && <span className="text-[8px] text-slate-500 block">Incl. GST: ₹{(item.gstAmount || 0).toFixed(2)} ({item.gstPercent || 0}%)</span>}
                      </td>
                      <td className="text-center">{item.quantitySold}</td>
                      <td className="text-right uppercase text-[9px]">{item.soldUnitType}</td>
                      <td className="text-right">₹{item.pricePerUnit.toFixed(2)}</td>
                      <td className="text-right font-bold text-slate-800">₹{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-slate-200 pt-2 space-y-1 font-mono text-[10px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{invoiceToPrint.subtotal.toFixed(2)}</span>
                </div>
                {invoiceToPrint.discount > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount:</span>
                    <span>-₹{invoiceToPrint.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Included GST Taxes:</span>
                  <span>₹{invoiceToPrint.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-extrabold text-slate-900 border-t border-slate-200 pt-1.5">
                  <span>TOTAL BILL:</span>
                  <span>₹{invoiceToPrint.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-500 pt-1">
                  <span>Paid Amount:</span>
                  <span>₹{invoiceToPrint.paidAmount.toFixed(2)}</span>
                </div>
                {invoiceToPrint.dueAmount > 0 && (
                  <div className="flex justify-between text-[10px] text-rose-600 font-black">
                    <span>OUTSTANDING DUE:</span>
                    <span>₹{invoiceToPrint.dueAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="text-center text-[9px] text-slate-400 font-medium border-t border-slate-100 pt-3">
                Thank you for choosing Aman Medicals! Wish you a speedy recovery.
              </div>
            </div>

            {/* Print / Share Control triggers */}
            <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition shadow"
              >
                <Printer className="w-4 h-4" />
                <span>Print Bill</span>
              </button>
              
              <button
                onClick={() => {
                  const link = `https://wa.me/${invoiceToPrint.patientMobile}?text=Dear%20${encodeURIComponent(invoiceToPrint.patientName)},%20your%20medical%20bill%20at%20Aman%20Pharma%20No:%20${invoiceToPrint.billNumber}%20amounting%20to%20Rs.%20${invoiceToPrint.totalAmount}%20is%20generated.%20Wish%20you%20good%20health!`;
                  window.open(link, "_blank");
                }}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition shadow"
              >
                <Share2 className="w-4 h-4" />
                <span>WhatsApp PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
