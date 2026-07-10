import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

code = code.replace(
  '  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;\n}',
  '  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;\n  onUpdateMedicine?: (id: string, updatedData: Partial<Medicine>) => void;\n}'
);

code = code.replace(
  '  onUpdatePurchaseInvoice\n}: ReportsModuleProps) {',
  '  onUpdatePurchaseInvoice,\n  onUpdateMedicine\n}: ReportsModuleProps) {'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
