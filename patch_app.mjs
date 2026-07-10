import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  `  const handleSynchronizeOfflineCache = async () => {
    setIsSyncing(true);
    if (!isOnline) {
      alert("Device is offline! Please enable internet simulation to sync.");
      return;
    }

    try {`,
  `  const handleSynchronizeOfflineCache = async () => {
    if (!isOnline) {
      alert("Device is offline! Please enable internet simulation to sync.");
      return;
    }
    setIsSyncing(true);
    try {`
);

app = app.replace(
  `    } catch (err: any) {
      alert(\`Network connection timed out: \${err.message}\`);
    }
    setIsSyncing(false);
  };`,
  `    } catch (err: any) {
      alert(\`Network connection timed out: \${err.message}\`);
    } finally {
      setIsSyncing(false);
    }
  };`
);

fs.writeFileSync('src/App.tsx', app);
