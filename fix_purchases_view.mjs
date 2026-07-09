import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

const stateToAdd = `
  const [showViewPurchase, setShowViewPurchase] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<any>(null);
`;

if (!pm.includes('showViewPurchase')) {
  pm = pm.replace(
    '  const [editingPurchase, setEditingPurchase] = useState<any>({});',
    '  const [editingPurchase, setEditingPurchase] = useState<any>({});\n' + stateToAdd
  );
}

if (!pm.includes('Eye')) {
  pm = pm.replace(
    'Trash2, Image as ImageIcon, Send, Edit3',
    'Trash2, Image as ImageIcon, Send, Edit3, Eye'
  );
}

pm = pm.replace(
  '<button onClick={() => { setEditingPurchase(inv); setShowEditPurchase(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>',
  '<button onClick={() => { setViewingPurchase(inv); setShowViewPurchase(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Eye className="w-4 h-4 inline-block" /></button>\n                    <button onClick={() => { setEditingPurchase(inv); setShowEditPurchase(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4 inline-block" /></button>'
);

const modals = `
      {showViewPurchase && viewingPurchase && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">View Purchase Invoice - {viewingPurchase.invoiceNumber}</h4>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-300 border-b border-slate-800 pb-2">
                <span>Dealer: <strong className="text-white">{viewingPurchase.dealerName}</strong></span>
                <span>Date: {new Date(viewingPurchase.purchaseDate).toLocaleString()}</span>
              </div>
              
              <div className="space-y-2">
                <div className="grid grid-cols-6 font-bold text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <div className="col-span-2">Item Name</div>
                  <div className="text-right">Qty</div>
                  <div className="text-right">Free</div>
                  <div className="text-right">Rate</div>
                  <div className="text-right">Total</div>
                </div>
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {viewingPurchase.items.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-6 text-slate-300">
                      <div className="col-span-2">{item.medicineName}</div>
                      <div className="text-right">{item.quantity} {item.purchaseUnit}</div>
                      <div className="text-right">{item.freeQuantity}</div>
                      <div className="text-right font-mono">₹{item.purchaseRate.toFixed(2)}</div>
                      <div className="text-right font-mono text-emerald-400">₹{item.total.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-2 grid grid-cols-2 text-slate-300 gap-2">
                <div className="text-right col-span-2 grid grid-cols-4">
                  <div className="col-span-3">Base Total:</div><div className="font-mono">₹{viewingPurchase.totalAmount.toFixed(2)}</div>
                  <div className="col-span-3">GST:</div><div className="font-mono">₹{viewingPurchase.gstAmount.toFixed(2)}</div>
                  <div className="col-span-3">Discount:</div><div className="font-mono">₹{viewingPurchase.discountAmount.toFixed(2)}</div>
                  <div className="col-span-3 font-bold">Grand Total:</div><div className="font-mono font-bold text-emerald-400">₹{(viewingPurchase.totalAmount + viewingPurchase.gstAmount - viewingPurchase.discountAmount).toFixed(2)}</div>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowViewPurchase(false)} className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
`;

pm = pm.replace(
  '      {showEditPurchase && (',
  modals + '\n      {showEditPurchase && ('
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
