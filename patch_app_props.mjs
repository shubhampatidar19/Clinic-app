import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n            />',
  '              onUpdatePurchaseInvoice={handleUpdatePurchaseInvoice}\n              onUpdateMedicine={handleUpdateMedicine}\n            />'
);

fs.writeFileSync('src/App.tsx', app);
