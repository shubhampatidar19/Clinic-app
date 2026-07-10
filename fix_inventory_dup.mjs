import fs from 'fs';
let code = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

code = code.replace(
  '      gstPercent: 0,\n    gstPercent: 0,',
  '    gstPercent: 0,'
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', code);
