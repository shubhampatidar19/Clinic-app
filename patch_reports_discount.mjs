import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

code = code.replace(
  'onChange={(e) => setEditingBill({ ...editingBill, discount: e.target.value })}',
  'onChange={(e) => {\n                    const discountStr = e.target.value;\n                    const totalAmount = (parseFloat(editingBill.subtotal) || 0) - (parseFloat(discountStr) || 0);\n                    setEditingBill({ ...editingBill, discount: discountStr, totalAmount });\n                  }}'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
