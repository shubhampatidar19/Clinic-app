import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  '<BillingSystem',
  '<BillingSystem\n              medicineGroups={medicineGroups}'
).replace(
  '<InventoryPharmacy',
  '<InventoryPharmacy\n              medicineGroups={medicineGroups}\n              onUpdateMedicineGroups={setMedicineGroups}'
).replace(
  '<PurchaseModule',
  '<PurchaseModule\n              medicineGroups={medicineGroups}'
).replace(
  '<ReportsModule',
  '<ReportsModule\n              medicineGroups={medicineGroups}'
);

fs.writeFileSync('src/App.tsx', app);
