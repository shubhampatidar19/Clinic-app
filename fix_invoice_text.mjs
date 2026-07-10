import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

bs = bs.replace(
  /<span>GST Taxes:<\/span>/,
  '<span>Included GST Taxes:</span>'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
