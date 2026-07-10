/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { UserRole } from "../types";
import { Smartphone, Wifi, WifiOff, RefreshCw, Layers, Radio, History, CheckCircle2 } from "lucide-react";

interface DeviceConfig {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export const SIMULATED_DEVICES: DeviceConfig[] = [
  { id: "device-owner", name: "Samsung Galaxy S24 Ultra (Owner)", role: UserRole.OWNER, email: "owner@clinic.com" },
  { id: "device-doctor", name: "Galaxy Tab S9 FE (Doctor)", role: UserRole.DOCTOR, email: "doctor@clinic.com" },
  { id: "device-cashier", name: "Redmi Note 12 POS (Cashier)", role: UserRole.CASHIER, email: "cashier@clinic.com" },
  { id: "device-pharma", name: "OnePlus Nord CE 3 (Pharmacist)", role: UserRole.PHARMACIST, email: "pharma@clinic.com" }
];

interface DeviceSimulatorProps {
  isSyncing?: boolean;
  activeDeviceId: string;
  isOnline: boolean;
  pendingQueueCount: number;
  lastSyncTime: string;
  onDeviceChange: (deviceId: string) => void;
  onToggleConnection: () => void;
  onForceSync: () => void;
  syncStatusLogs: string[];
  onlineDevicesFromServer: any[];
}

export default function DeviceSimulator({
  activeDeviceId,
  isOnline,
  pendingQueueCount,
  lastSyncTime,
  onDeviceChange,
  onToggleConnection,
  onForceSync,
  syncStatusLogs,
  onlineDevicesFromServer,
  isSyncing = false
}: DeviceSimulatorProps) {
  const currentDevice = SIMULATED_DEVICES.find((d) => d.id === activeDeviceId) || SIMULATED_DEVICES[0];

  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl shadow-2xl overflow-hidden border border-slate-800" id="device-simulator-panel">
      {/* Top Device Status Bar */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Smartphone className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold tracking-tight text-white">Android Emulator & Sync Dashboard</h4>
            <p className="text-[10px] text-slate-400">Simulate offline billing & instant multi-device cloud merges</p>
          </div>
        </div>

        {/* Network Toggle Button */}
        <button
          onClick={onToggleConnection}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 shadow-md ${
            isOnline
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10"
              : "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/10"
          }`}
        >
          {isOnline ? (
            <>
              <Wifi className="w-3.5 h-3.5" />
              <span>ONLINE (Active Auto-Sync)</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 animate-bounce" />
              <span>OFFLINE (Save to SQLite)</span>
            </>
          )}
        </button>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Switcher Card */}
        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
          <div className="flex items-center justify-between mb-3 text-white">
            <span className="text-xs font-semibold uppercase text-slate-400">Active Device Shell</span>
            <span className="text-[10px] bg-slate-800 text-emerald-400 font-mono px-2 py-0.5 rounded-full">v1.2.0</span>
          </div>

          <div className="space-y-2">
            {SIMULATED_DEVICES.map((device) => {
              const isActive = device.id === activeDeviceId;
              return (
                <button
                  key={device.id}
                  onClick={() => onDeviceChange(device.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-medium transition-all duration-150 flex items-center justify-between ${
                    isActive
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold"
                      : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Smartphone className={`w-3.5 h-3.5 ${isActive ? "text-emerald-400" : "text-slate-500"}`} />
                    <div className="truncate max-w-[140px]">
                      <div className="text-white font-semibold text-[11px] truncate">{device.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono">{device.email}</div>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-slate-850 text-slate-300 shrink-0 font-mono uppercase">
                    {device.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        
        {/* Sync Progress Indicator */}
        {isSyncing && (
          <div className="bg-slate-950/40 p-4 rounded-xl border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Synchronizing with Central Server...
              </span>
              <span className="text-[10px] text-slate-400 font-mono">In Progress</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full animate-[sync-progress_2s_ease-in-out_infinite]" style={{ width: '100%', transformOrigin: 'left', animation: 'indeterminate-progress 1.5s infinite linear' }}></div>
            </div>
            <style>
              {`
                @keyframes indeterminate-progress {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
              `}
            </style>
          </div>
        )}


        {/* Local Sync Queue Card */}
        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
          <div className="flex items-center justify-between mb-3 text-white">
            <span className="text-xs font-semibold uppercase text-slate-400 font-mono">SQLite State & Queue</span>
            {pendingQueueCount > 0 && (
              <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full animate-pulse">
                {pendingQueueCount} Pending Upstream
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400">Local Cache:</span>
              <span className="font-mono text-emerald-400">SQLite Encrypted Room DB</span>
            </div>

            <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400">Queue Status:</span>
              <span className={`font-mono ${pendingQueueCount > 0 ? "text-amber-400 animate-pulse font-bold" : "text-emerald-400"}`}>
                {pendingQueueCount === 0 ? "Fully Synchronized" : `${pendingQueueCount} records queued`}
              </span>
            </div>

            <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400">Last Successful Sync:</span>
              <span className="font-mono text-[10px] text-indigo-300">
                {lastSyncTime ? new Date(lastSyncTime).toLocaleTimeString() : "Never Synced"}
              </span>
            </div>

            {/* Sync Now Button */}
            <button
              onClick={onForceSync}
              disabled={!isOnline || pendingQueueCount === 0 || isSyncing}
              className="w-full mt-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-xs font-bold transition shadow-md focus:outline-none"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${pendingQueueCount > 0 && isOnline ? "animate-spin" : ""}`} />
              <span>{isSyncing ? "Syncing..." : "Synchronize SQLite to Server DB"}</span>
            </button>
          </div>
        </div>

        {/* Central Server Registry (Owner Dashboard view) */}
        <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2 text-white">
              <span className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-indigo-400 animate-ping" /> Central Registry
              </span>
              <span className="text-[10px] font-mono text-slate-400">Active Node Connection</span>
            </div>

            <div className="max-h-[110px] overflow-y-auto space-y-1.5 pr-1">
              {onlineDevicesFromServer.length === 0 ? (
                <div className="text-[10px] text-slate-500 py-3 text-center">No active connections recorded in main db</div>
              ) : (
                onlineDevicesFromServer.map((dev) => (
                  <div key={dev.deviceId} className="flex justify-between items-center text-[10px] bg-slate-900/60 p-1.5 rounded border border-slate-800">
                    <span className="text-slate-300 truncate max-w-[140px] font-medium">{dev.deviceName}</span>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <span className="font-mono bg-indigo-950 px-1.5 py-0.5 rounded text-indigo-300">{dev.userRole}</span>
                      <span className={`w-1.5 h-1.5 rounded-full ${dev.isOnline ? "bg-emerald-400" : "bg-slate-600"}`} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[9px] text-slate-500 border-t border-slate-800 mt-2 pt-2 flex items-center justify-between">
            <span>Conflict Engine: <strong className="text-indigo-400">Timestamp-Priority Merge</strong></span>
            <span>Security: <strong className="text-emerald-400">HTTPS Encryption</strong></span>
          </div>
        </div>
      </div>

      {/* Sync Live logs footer */}
      <div className="bg-slate-950 p-3 border-t border-slate-850 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-400 text-[10px] w-full max-w-[90%] truncate">
          <History className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="text-slate-500 uppercase tracking-wide shrink-0">Sync Event Log:</span>
          <span className="font-mono text-emerald-400 truncate">
            {syncStatusLogs[syncStatusLogs.length - 1] || "Waiting for synchronization trigger..."}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Local Data Persisted</span>
        </div>
      </div>
    </div>
  );
}
