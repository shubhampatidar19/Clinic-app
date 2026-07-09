import fs from 'fs';
let rm = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

// We need to add showViewBill modal
const stateToAdd = `
  const [showViewBill, setShowViewBill] = useState(false);
  const [viewingBill, setViewingBill] = useState<any>(null);
  const [showViewPurchase, setShowViewPurchase] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<any>(null);
`;

if (!rm.includes('showViewBill')) {
  rm = rm.replace(
    '  const [editingBill, setEditingBill] = useState<any>({});',
    '  const [editingBill, setEditingBill] = useState<any>({});\n' + stateToAdd
  );
}

// Ensure Eye icon is imported
if (!rm.includes('Eye')) {
  rm = rm.replace(
    'import { FileSpreadsheet, Download, RefreshCcw, FileText, CheckCircle2, Edit3 } from "lucide-react";',
    'import { FileSpreadsheet, Download, RefreshCcw, FileText, CheckCircle2, Edit3, Eye } from "lucide-react";'
  );
}

// Add view button in Bills List
rm = rm.replace(
  '<button onClick={() => { setEditingBill(b); setShowEditBill(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>',
  '<button onClick={() => { setViewingBill(b); setShowViewBill(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Eye className="w-4 h-4 inline-block" /></button>\n                    <button onClick={() => { setEditingBill(b); setShowEditBill(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>'
);

// Add view modal
const modals = `
      {showViewBill && viewingBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">View Sales Invoice - {viewingBill.billNumber}</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-300 border-b border-slate-800 pb-2">
                <span>Patient: <strong className="text-white">{viewingBill.patientName}</strong></span>
                <span>Date: {new Date(viewingBill.dateTime).toLocaleString()}</span>
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-4 font-bold text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <div className="col-span-2">Item</div>
                  <div className="text-right">Qty</div>
                  <div className="text-right">Total</div>
                </div>
                <div className="max-h-[250px] overflow-y-auto space-y-2">
                  {viewingBill.items.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-4 text-slate-300">
                      <div className="col-span-2">{item.name} <span className="text-[10px] text-slate-500 block">Rate: ₹{(item.total / item.quantitySold).toFixed(2)}</span></div>
                      <div className="text-right">{item.quantitySold} {item.soldUnitType}</div>
                      <div className="text-right font-mono text-emerald-400">₹{item.total.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2 grid grid-cols-2 text-slate-300">
                <div>Subtotal: ₹{viewingBill.subtotal.toFixed(2)}</div>
                <div className="text-right">Discount: ₹{viewingBill.discount.toFixed(2)}</div>
                <div>Tax: ₹{viewingBill.tax.toFixed(2)}</div>
                <div className="text-right font-bold text-emerald-400">Total: ₹{viewingBill.totalAmount.toFixed(2)}</div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowViewBill(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
`;

rm = rm.replace(
  '      {showEditBill && (',
  modals + '\n      {showEditBill && ('
);

fs.writeFileSync('src/components/ReportsModule.tsx', rm);
