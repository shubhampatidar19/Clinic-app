import fs from 'fs';

const files = [
  'src/components/BillingSystem.tsx',
  'src/components/PurchaseModule.tsx',
  'src/components/InventoryPharmacy.tsx',
  'src/App.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf-8');
  code = code.replace(/,\s*string\s*}/g, '}');
  code = code.replace(/{\s*string\s*,/g, '{');
  code = code.replace(/import\s*{\s*string\s*}\s*from\s*"\.\.\/types";/g, '');
  code = code.replace(/import\s*{\s*string\s*}\s*from\s*"\.\/types";/g, '');
  
  // also fix in App.tsx
  code = code.replace(/,\n\s*string,/g, ',');
  code = code.replace(/string,\n/g, '');
  
  fs.writeFileSync(file, code);
});
