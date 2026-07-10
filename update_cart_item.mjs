import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

bs = bs.replace(
  '{item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)})',
  '{item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)} | GST: {item.medicine.gstPercent || 0}%)'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
