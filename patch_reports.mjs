import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

// Add props
code = code.replace(
  '  medicines: Medicine[];\n  purchases: PurchaseInvoice[];\n} // end interface',
  '  medicines: Medicine[];\n  purchases: PurchaseInvoice[];\n  onUpdateBill?: (id: string, updatedData: Partial<Bill>) => void;\n  onUpdatePurchaseInvoice?: (id: string, updatedData: Partial<PurchaseInvoice>) => void;\n}'
);

code = code.replace(
  '  medicines,\n  purchases\n}: ReportsModuleProps) {',
  '  medicines,\n  purchases,\n  onUpdateBill,\n  onUpdatePurchaseInvoice\n}: ReportsModuleProps) {'
);

// Add state
const stateToAdd = `
  const [showEditBill, setShowEditBill] = useState(false);
  const [editingBill, setEditingBill] = useState({});

  const [showEditPurchase, setShowEditPurchase] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState({});
`;

code = code.replace(
  '  const [reportRange, setReportRange] = useState("TODAY");',
  '  const [reportRange, setReportRange] = useState("TODAY");\n' + stateToAdd
);

// Import Edit3
if (!code.includes('Edit3')) {
  code = code.replace(
    'import { FileSpreadsheet, Download, RefreshCcw, FileText, CheckCircle2 } from "lucide-react";',
    'import { FileSpreadsheet, Download, RefreshCcw, FileText, CheckCircle2, Edit3 } from "lucide-react";'
  );
}

// Add Edit Button in Bills
code = code.replace(
  '<span className="text-slate-300 font-bold">{b.billNumber}</span>',
  '<span className="text-slate-300 font-bold">{b.billNumber}</span>\n                    <button onClick={() => { setEditingBill(b); setShowEditBill(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>'
);

// Modals
const modals = `
      {showEditBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Sales Invoice</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateBill && editingBill.id) {
                onUpdateBill(editingBill.id, {
                  totalAmount: parseFloat(editingBill.totalAmount) || 0,
                  discount: parseFloat(editingBill.discount) || 0,
                  paymentMode: editingBill.paymentMode
                });
              }
              setShowEditBill(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingBill.totalAmount || ""}
                  onChange={(e) => setEditingBill({ ...editingBill, totalAmount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Discount (₹)</label>
                <input
                  type="number"
                  required
                  value={editingBill.discount || ""}
                  onChange={(e) => setEditingBill({ ...editingBill, discount: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Payment Mode</label>
                <select
                  value={editingBill.paymentMode || "CASH"}
                  onChange={(e) => setEditingBill({ ...editingBill, paymentMode: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  <option value="CASH">CASH</option>
                  <option value="CREDIT">CREDIT</option>
                  <option value="UPI">UPI / ONLINE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditBill(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
`;

code = code.replace(
  '    </div>\n  );\n}\n',
  modals + '\n    </div>\n  );\n}\n'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
