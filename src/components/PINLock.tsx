/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserRole } from "../types";
import { Shield, Key, Eye, EyeOff, Check, AlertCircle } from "lucide-react";

interface PINLockProps {
  onUnlock: (role: UserRole, email: string) => void;
  currentRole?: UserRole;
  currentEmail?: string;
}

const DEMO_CREDENTIALS = [
  { role: UserRole.OWNER, email: "owner@clinic.com", pin: "1111", desc: "Full access to billing, inventory, reports, audit logs, devices." },
  { role: UserRole.DOCTOR, email: "doctor@clinic.com", pin: "2222", desc: "Access to patients, clinical visits, diagnostics, prescriptions." },
  { role: UserRole.MANAGER, email: "manager@clinic.com", pin: "3333", desc: "Access to inventory, purchases, billing, dealer ledgers." },
  { role: UserRole.CASHIER, email: "cashier@clinic.com", pin: "4444", desc: "Quick checkout, basic billing, patient lookups, receipts." },
  { role: UserRole.PHARMACIST, email: "pharma@clinic.com", pin: "5555", desc: "Manage stock, medicine shelf locators, low stock order lists." }
];

export default function PINLock({ onUnlock, currentRole, currentEmail }: PINLockProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole || UserRole.OWNER);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  const activeCreds = DEMO_CREDENTIALS.find((c) => c.role === selectedRole)!;

  const handleKeyPress = (num: string) => {
    setError("");
    if (pin.length < 4) {
      setPin((prev) => prev + num);
    }
  };

  const handleClear = () => {
    setPin("");
    setError("");
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (pin === activeCreds.pin) {
      onUnlock(selectedRole, activeCreds.email);
    } else {
      setError("Invalid security PIN. Please try again.");
      setPin("");
      setAttempts((a) => a + 1);
    }
  };

  // Quick unlock for easier testing
  const handleQuickUnlock = (cred: typeof DEMO_CREDENTIALS[0]) => {
    onUnlock(cred.role, cred.email);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] py-12 px-4" id="pin-lock-container">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-emerald-50 rounded-full text-emerald-600 mb-3">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Secure Access Portal</h2>
          <p className="text-slate-500 text-sm mt-1">
            Clinic & Pharmacy ERP Enterprise Authentication
          </p>
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Select Employee Role
          </label>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                type="button"
                onClick={() => {
                  setSelectedRole(cred.role);
                  setPin("");
                  setError("");
                }}
                className={`p-2.5 rounded-xl text-left border text-xs font-medium transition-all duration-200 flex flex-col justify-between ${
                  selectedRole === cred.role
                    ? "border-emerald-500 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/20"
                    : "border-slate-200 hover:border-slate-300 text-slate-600 bg-slate-50/50"
                }`}
              >
                <span>{cred.role}</span>
                <span className="text-[10px] text-slate-400 mt-1 truncate">{cred.email}</span>
              </button>
            ))}
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-500 border border-slate-100 mb-4">
            <span className="font-semibold text-slate-700">Role Permissions: </span>
            {activeCreds.desc}
          </div>
        </div>

        {/* PIN Entry form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Enter Security PIN
              </label>
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-xs"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPin ? "Hide" : "Show"} PIN
              </button>
            </div>

            {/* PIN Display Dots */}
            <div className="flex justify-center gap-3 py-2.5">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                    pin.length > index
                      ? "bg-emerald-500 border-emerald-500 scale-110"
                      : "border-slate-300 bg-transparent"
                  }`}
                />
              ))}
            </div>

            {error && (
              <div className="mt-2 flex items-center gap-2 text-rose-600 text-xs bg-rose-50 p-2 rounded-lg border border-rose-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Secure PIN Keyboard */}
          <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleKeyPress(num)}
                className="w-16 h-16 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-xl font-semibold text-slate-700 transition-all flex items-center justify-center focus:outline-none"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="w-16 h-16 rounded-full text-sm font-semibold text-slate-500 hover:bg-slate-50 active:bg-slate-100 transition-all flex items-center justify-center focus:outline-none"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleKeyPress("0")}
              className="w-16 h-16 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-xl font-semibold text-slate-700 transition-all flex items-center justify-center focus:outline-none"
            >
              0
            </button>
            <button
              type="submit"
              disabled={pin.length !== 4}
              className="w-16 h-16 rounded-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:bg-slate-100 disabled:text-slate-400 text-white transition-all flex items-center justify-center focus:outline-none shadow-md shadow-emerald-600/10"
            >
              <Check className="w-6 h-6" />
            </button>
          </div>
        </form>

        {/* Quick Demo Assist */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400 font-medium mb-2 uppercase tracking-wide">
            🚀 Quick Unlock For Testing
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                onClick={() => handleQuickUnlock(cred)}
                className="px-2 py-1 text-[10px] font-semibold bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-800 rounded-md border border-emerald-100/60 transition"
              >
                {cred.role} ({cred.pin})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
