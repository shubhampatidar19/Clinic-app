import fs from 'fs';
let code = fs.readFileSync('src/components/DeviceSimulator.tsx', 'utf-8');

code = code.replace(
  'disabled={!isOnline || pendingQueueCount === 0}',
  'disabled={!isOnline || pendingQueueCount === 0 || isSyncing}'
);

code = code.replace(
  /<span>Synchronize SQLite to Server DB<\/span>/,
  '<span>{isSyncing ? "Syncing..." : "Synchronize SQLite to Server DB"}</span>'
);

fs.writeFileSync('src/components/DeviceSimulator.tsx', code);
