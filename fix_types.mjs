import fs from 'fs';

// Fix PatientManagement.tsx
let pm = fs.readFileSync('src/components/PatientManagement.tsx', 'utf-8');
pm = pm.replace(/item.medicineName/g, 'item.name');
pm = pm.replace(/item.quantity/g, 'item.quantitySold');
pm = pm.replace(/item.unitType/g, 'item.soldUnitType');
fs.writeFileSync('src/components/PatientManagement.tsx', pm);

// Fix ReportsModule.tsx
let rm = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');
rm = rm.replace(/p.date/g, 'p.purchaseDate');

// Let's make sure the interface is updated correctly.
if (!rm.includes('onUpdateBill?:')) {
  rm = rm.replace(
    '  purchases: PurchaseInvoice[];\n}',
    '  purchases: PurchaseInvoice[];\n  onUpdateBill?: (id: string, updatedData: Partial<Bill>) => void;\n  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;\n}'
  );
  rm = rm.replace(
    '  purchases\n}: ReportsModuleProps) {',
    '  purchases,\n  onUpdateBill,\n  onUpdatePurchaseInvoice\n}: ReportsModuleProps) {'
  );
}
fs.writeFileSync('src/components/ReportsModule.tsx', rm);

// Fix PurchaseModule.tsx
let pum = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');
if (!pum.includes('onUpdatePurchaseInvoice?:')) {
  pum = pum.replace(
    '  onAddPurchaseInvoice: (invoiceData: Omit<PurchaseInvoice, "id" | "createdAt" | "updatedAt" | "isDeleted">) => void;\n}',
    '  onAddPurchaseInvoice: (invoiceData: Omit<PurchaseInvoice, "id" | "createdAt" | "updatedAt" | "isDeleted">) => void;\n  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;\n}'
  );
  pum = pum.replace(
    '  onAddPurchaseInvoice\n}: PurchaseModuleProps) {',
    '  onAddPurchaseInvoice,\n  onUpdatePurchaseInvoice\n}: PurchaseModuleProps) {'
  );
  
  // Add state for edit
  const pumState = `
  const [showEditPurchase, setShowEditPurchase] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState({});
`;
  pum = pum.replace(
    '  const [scanStatus, setScanStatus] = useState("IDLE");',
    '  const [scanStatus, setScanStatus] = useState("IDLE");\n' + pumState
  );
  
  // Import Edit3
  if (!pum.includes('Edit3')) {
    pum = pum.replace('Trash2, Image as ImageIcon, Send', 'Trash2, Image as ImageIcon, Send, Edit3');
  }

  // Add Edit Button in purchases list
  pum = pum.replace(
    '<span className="text-slate-300 font-bold">{inv.invoiceNumber}</span>',
    '<span className="text-slate-300 font-bold">{inv.invoiceNumber}</span>\n                    <button onClick={() => { setEditingPurchase(inv); setShowEditPurchase(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>'
  );

  // Add modal
  const pumModals = `
      {showEditPurchase && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Purchase Invoice</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdatePurchaseInvoice && editingPurchase.id) {
                onUpdatePurchaseInvoice(editingPurchase.id, {
                  invoiceNumber: editingPurchase.invoiceNumber,
                  totalAmount: parseFloat(editingPurchase.totalAmount) || 0,
                  gstAmount: parseFloat(editingPurchase.gstAmount) || 0,
                  discountAmount: parseFloat(editingPurchase.discountAmount) || 0
                });
              }
              setShowEditPurchase(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Invoice Number</label>
                <input
                  type="text"
                  required
                  value={editingPurchase.invoiceNumber || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, invoiceNumber: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.totalAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, totalAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">GST Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.gstAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, gstAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Discount Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingPurchase.discountAmount || ""}
                  onChange={(e) => setEditingPurchase({ ...editingPurchase, discountAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditPurchase(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
`;
  pum = pum.replace(
    '    </div>\n  );\n}\n',
    pumModals + '\n    </div>\n  );\n}\n'
  );
}

fs.writeFileSync('src/components/PurchaseModule.tsx', pum);

