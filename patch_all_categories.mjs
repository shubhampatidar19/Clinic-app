import fs from 'fs';

const files = [
  'src/App.tsx',
  'src/components/BillingSystem.tsx',
  'src/components/PurchaseModule.tsx',
  'src/components/InventoryPharmacy.tsx',
  'src/components/ReportsModule.tsx',
  'src/components/SettingsBackup.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf-8');
  
  // Replace MedicineCategory.<ENUM> with "Value"
  code = code.replace(/MedicineCategory\.TABLETS/g, '"Tablets"');
  code = code.replace(/MedicineCategory\.CAPSULES/g, '"Capsules"');
  code = code.replace(/MedicineCategory\.SYRUPS/g, '"Syrups"');
  code = code.replace(/MedicineCategory\.INJECTIONS/g, '"Injections"');
  code = code.replace(/MedicineCategory\.CREAMS/g, '"Creams"');
  code = code.replace(/MedicineCategory\.OINTMENTS/g, '"Ointments"');
  code = code.replace(/MedicineCategory\.DROPS/g, '"Drops"');
  code = code.replace(/MedicineCategory\.SURGICAL/g, '"Surgical"');
  code = code.replace(/MedicineCategory\.CONSUMABLES/g, '"Consumables"');
  code = code.replace(/MedicineCategory\.AYURVEDIC/g, '"Ayurvedic"');
  code = code.replace(/MedicineCategory\.VETERINARY/g, '"Veterinary"');
  code = code.replace(/MedicineCategory\.OTHERS/g, '"Others"');

  fs.writeFileSync(file, code);
});
