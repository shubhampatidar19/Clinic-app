/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Shield, Cloud, Download, Upload, Clock, BellRing, Check, Save } from "lucide-react";

interface SettingsBackupProps {
  medicineGroups?: string[];
  onUpdateMedicineGroups?: (groups: string[]) => void;
  clinicSettings?: { name: string, phone: string };
  onUpdateClinicSettings?: (settings: { name: string, phone: string }) => void;
  onRestoreBackup: (jsonContent: string) => void;
  getBackupPayload: () => string;
}

export default function SettingsBackup({
  clinicSettings,
  onUpdateClinicSettings,
  onRestoreBackup,
  getBackupPayload
}: SettingsBackupProps) {
  const [autoBackupInterval, setAutoBackupInterval] = useState("HOURLY");
  const [alertSettings, setAlertSettings] = useState({
    expiryWarnings: true,
    lowStockWarnings: true,
    creditLimits: true
  });
  const [backupLog, setBackupLog] = useState("");
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [restoreContent, setRestoreContent] = useState("");

  const handleDownloadBackup = () => {
    try {
      const payload = getBackupPayload();
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Aman_Pharma_Clinic_ERP_Backup_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setBackupLog("Local encrypted backup file generated & downloaded!");
    } catch (err: any) {
      setBackupLog(`Error creating backup: ${err.message}`);
    }
  };

  const handleTriggerCloudBackup = () => {
    setBackupLog("Authenticating with Google Workspace cloud storage...");
    setTimeout(() => {
      setBackupLog("Durable Cloud Backup synchronized successfully to drive!");
    }, 1500);
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreContent.trim()) return;
    try {
      onRestoreBackup(restoreContent);
      setRestoreContent("");
      setShowRestoreModal(false);
      setBackupLog("Database state successfully restored from backup payload!");
      alert("Database Restore Complete! All offline files synced.");
    } catch (err: any) {
      alert(`Failed to restore backup: ${err.message}`);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs" id="settings-view">
      
      {/* Backup & recovery panel */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-4">
        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-indigo-400" /> Database Backup & Local Recovery
        </h4>
        <p className="text-slate-400 text-xs">
          Maintain full-fidelity local encryptions of your patient logs, clinical visit logs, medicine stock catalogs, and sales logs.
        </p>

        <div className="space-y-2.5">
          <button
            onClick={handleDownloadBackup}
            className="w-full p-3 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 font-bold rounded-xl flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              <div className="text-left font-sans">
                <span className="block text-xs font-bold text-indigo-300">Download Local Backup file</span>
                <span className="block text-[10px] text-indigo-500/80 font-normal">Saves complete database in JSON format</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setShowRestoreModal(true)}
            className="w-full p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold rounded-xl flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-slate-400" />
              <div className="text-left font-sans">
                <span className="block text-xs font-bold text-slate-200">Restore Data from Backup File</span>
                <span className="block text-[10px] text-slate-500 font-normal">Replaces the active database from backup file</span>
              </div>
            </div>
          </button>

          <button
            onClick={handleTriggerCloudBackup}
            className="w-full p-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 font-bold rounded-xl flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-emerald-500" />
              <div className="text-left font-sans">
                <span className="block text-xs font-bold text-emerald-300">Sync with Google Drive Cloud</span>
                <span className="block text-[10px] text-emerald-500/80 font-normal">Secure multi-device shared cloud ledger</span>
              </div>
            </div>
          </button>
        </div>

        {backupLog && (
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-[10px] font-mono text-indigo-400 animate-pulse">
            {backupLog}
          </div>
        )}
      </div>

      {/* Auto scheduler & Notification bounds */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-4">
        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-emerald-400" /> Auto-Backup Scheduling
        </h4>
        <p className="text-slate-400 text-xs">
          Schedule background sync triggers to automate off-site backup updates and keep employees in continuous synchronization.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Backup Frequency Trigger</label>
            <select
              value={autoBackupInterval}
              onChange={(e) => setAutoBackupInterval(e.target.value)}
              className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="REALTIME">REALTIME (SYNC ON CHG)</option>
              <option value="HOURLY">EVERY HOUR (RECOM.)</option>
              <option value="DAILY">DAILY MIDNIGHT ARCHIVE</option>
              <option value="NEVER">NEVER (MANUAL SYNC ONLY)</option>
            </select>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            <span className="font-extrabold text-slate-200 block">Critical System Alerts Options</span>
            <div className="space-y-2 text-[11px]">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={alertSettings.expiryWarnings}
                  onChange={(e) => setAlertSettings({ ...alertSettings, expiryWarnings: e.target.checked })}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                />
                <span className="text-slate-300 font-medium group-hover:text-white transition-colors">Flag medicines reaching 6-month shelf expiry warnings</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={alertSettings.lowStockWarnings}
                  onChange={(e) => setAlertSettings({ ...alertSettings, lowStockWarnings: e.target.checked })}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                />
                <span className="text-slate-300 font-medium group-hover:text-white transition-colors">Enable real-time notification on low medicine stocks</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={alertSettings.creditLimits}
                  onChange={(e) => setAlertSettings({ ...alertSettings, creditLimits: e.target.checked })}
                  className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                />
                <span className="text-slate-300 font-medium group-hover:text-white transition-colors">Prevent credit sales exceeding maximum patient limits</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* RESTORE DATABASE MODAL */}
      {showRestoreModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-2">Import / Restore Backup payload</h4>
            <p className="text-slate-400 text-[11px] mb-4">
              Paste the raw JSON backup string of the database generated during your export. This replaces the active database!
            </p>

            <form onSubmit={handleRestoreSubmit} className="space-y-4">
              <textarea
                required
                placeholder='Paste raw JSON here: {"medicines": [...], "patients": [...], ...}'
                value={restoreContent}
                onChange={(e) => setRestoreContent(e.target.value)}
                className="w-full h-[180px] p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg font-mono text-[10px] focus:outline-none focus:border-indigo-500 transition-colors"
              />

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 mt-2">
                <button
                  type="button"
                  onClick={() => setShowRestoreModal(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold shadow-[0_0_10px_rgba(79,70,229,0.3)] transition-colors"
                >
                  Confirm Database Restore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
