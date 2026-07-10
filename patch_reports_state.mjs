import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

code = code.replace(
  'const [editingBill, setEditingBill] = useState<any>({});',
  'const [editingBill, setEditingBill] = useState<any>({});\n  const [removedItems, setRemovedItems] = useState<any[]>([]);'
);

code = code.replace(
  'onClick={() => { setEditingBill(bill); setShowEditBill(true); }}',
  'onClick={() => { setEditingBill(JSON.parse(JSON.stringify(bill))); setRemovedItems([]); setShowEditBill(true); }}'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
