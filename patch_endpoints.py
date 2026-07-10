import re

with open('server.ts', 'r') as f:
    content = f.read()

# Replace /api/sync endpoint
sync_target = r"""app.post\("/api/sync", \(req, res\) => \{
  const \{ deviceId, deviceName, userEmail, userRole, lastSyncTimestamp, pendingQueue \} = req.body;
.*?
  res.json\(\{
    success: true,
.*?
  \}\);
\}\);"""

sync_repl = """app.post("/api/sync", async (req, res) => {
  const { deviceId, deviceName, userEmail, userRole, lastSyncTimestamp, pendingQueue } = req.body;
  
  if (!deviceId) {
    return res.status(400).json({ error: "deviceId is required for synchronization" });
  }

  const serverTimestamp = Date.now();
  const serverTimeISO = new Date(serverTimestamp).toISOString();
  
  const deviceMeta = {
    deviceId,
    deviceName: deviceName || "Unknown Phone",
    userEmail: userEmail || "anonymous@clinic.com",
    userRole: userRole || "Staff",
    lastSyncTime: serverTimeISO,
    isOnline: true,
    loginTime: serverTimeISO
  };

  const clientLastSyncDate = new Date(lastSyncTimestamp || 0);

  try {
    const { syncedIds, pulledRecords } = await dbProvider.sync(deviceMeta, pendingQueue, clientLastSyncDate, serverTimeISO);
    
    res.json({
      success: true,
      serverTimestamp,
      syncedIds,
      pulledRecords
    });
  } catch (error: any) {
    console.error("Sync error:", error);
    res.status(500).json({ error: "Internal Server Error during sync", details: error.message });
  }
});"""
content = re.sub(sync_target, sync_repl, content, flags=re.DOTALL)

# Replace /api/dashboard/summary
dashboard_target = r"""app.get\("/api/dashboard/summary", \(req, res\) => \{
  const db = readDatabase\(\);
  res.json\(\{
    devices: db.devices \|\| \[\],
    logs: db.audit_logs.slice\(-50\)
  \}\);
\}\);"""

dashboard_repl = """app.get("/api/dashboard/summary", async (req, res) => {
  try {
    const summary = await dbProvider.getDashboardSummary();
    res.json(summary);
  } catch (error: any) {
    console.error("Dashboard error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});"""
content = re.sub(dashboard_target, dashboard_repl, content, flags=re.DOTALL)

# Replace /api/reset
reset_target = r"""app.post\("/api/reset", \(req, res\) => \{
  writeDatabase\(DEFAULT_STORE\);
  res.json\(\{ success: true, message: "Database reset to defaults" \}\);
\}\);"""

reset_repl = """app.post("/api/reset", async (req, res) => {
  try {
    await dbProvider.resetDatabase();
    res.json({ success: true, message: "Database reset to defaults" });
  } catch (error: any) {
    console.error("Reset error:", error);
    res.status(500).json({ error: "Cannot reset database in current configuration", details: error.message });
  }
});"""
content = re.sub(reset_target, reset_repl, content, flags=re.DOTALL)

with open('server.ts', 'w') as f:
    f.write(content)
