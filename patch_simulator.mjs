import fs from 'fs';
let code = fs.readFileSync('src/components/DeviceSimulator.tsx', 'utf-8');

code = code.replace(
  'interface DeviceSimulatorProps {',
  'interface DeviceSimulatorProps {\n  isSyncing?: boolean;'
);

code = code.replace(
  'onlineDevicesFromServer',
  'onlineDevicesFromServer,\n  isSyncing = false'
);

const progressUi = `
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
              {\`
                @keyframes indeterminate-progress {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(100%); }
                }
              \`}
            </style>
          </div>
        )}
`;

code = code.replace(
  '{/* Local Sync Queue Card */}',
  progressUi + '\n\n        {/* Local Sync Queue Card */}'
);

fs.writeFileSync('src/components/DeviceSimulator.tsx', code);
