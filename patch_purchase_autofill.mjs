import fs from 'fs';
let code = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

code = code.replace(
  'stripToTablets: found.stripToTablets,',
  'stripToTablets: found.stripToTablets,\n                                gstPercent: found.gstPercent || 12,'
);

fs.writeFileSync('src/components/PurchaseModule.tsx', code);
