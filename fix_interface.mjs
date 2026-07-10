import fs from 'fs';
let code = fs.readFileSync('src/components/DeviceSimulator.tsx', 'utf-8');

code = code.replace(
  '  onlineDevicesFromServer,\n  isSyncing = false: any[];',
  '  onlineDevicesFromServer: any[];'
);

code = code.replace(
  '  onlineDevicesFromServer\n}: DeviceSimulatorProps) {',
  '  onlineDevicesFromServer,\n  isSyncing = false\n}: DeviceSimulatorProps) {'
);

fs.writeFileSync('src/components/DeviceSimulator.tsx', code);
