import fs from 'fs';
let rm = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

// The Purchases in ReportsModule doesn't have an Edit/View option currently, we only added Edit in PurchaseModule itself! Wait, in ReportsModule there are purchases listed in a table. Let's add View button there as well, but maybe the edit was in PurchaseModule. Let's check ReportsModule for purchases.
