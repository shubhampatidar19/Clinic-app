import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n              onUpdateMedicine={handleUpdateMedicine}\n            />',
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n            />'
);

app = app.replace(
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n            />\n          )}\n\n          {activeTab === "SETTINGS"',
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n              onUpdateMedicine={handleUpdateMedicine}\n            />\n          )}\n\n          {activeTab === "SETTINGS"'
);

fs.writeFileSync('src/App.tsx', app);
