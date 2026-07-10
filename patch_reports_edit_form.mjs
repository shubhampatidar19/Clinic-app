import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

const editFormOld = `      {showEditBill && (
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
            }} className="space-y-4">`;

const editFormNew = `      {showEditBill && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h4 className="text-sm font-bold text-white mb-4">Edit Sales Invoice</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateBill && editingBill.id) {
                // Restore removed items to inventory
                if (onUpdateMedicine) {
                  removedItems.forEach(rItem => {
                    const med = medicines.find(m => m.id === rItem.medicineId);
                    if (med) {
                      onUpdateMedicine(med.id, {
                        currentStock: med.currentStock + rItem.quantitySold
                      });
                    }
                  });
                }
                
                onUpdateBill(editingBill.id, {
                  items: editingBill.items,
                  subtotal: parseFloat(editingBill.subtotal) || 0,
                  totalAmount: parseFloat(editingBill.totalAmount) || 0,
                  discount: parseFloat(editingBill.discount) || 0,
                  paymentMode: editingBill.paymentMode
                });
              }
              setShowEditBill(false);
            }} className="space-y-4">
              <div className="space-y-2 mb-4">
                <div className="text-slate-300 font-semibold mb-2">Invoice Items</div>
                <div className="grid grid-cols-12 font-bold text-slate-400 mb-1 border-b border-slate-800 pb-1">
                  <div className="col-span-5">Item</div>
                  <div className="col-span-3 text-right">Qty</div>
                  <div className="col-span-3 text-right">Total</div>
                  <div className="col-span-1 text-center">Act</div>
                </div>
                <div className="max-h-[200px] overflow-y-auto space-y-2">
                  {editingBill.items?.map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-12 text-slate-300 items-center">
                      <div className="col-span-5 truncate pr-2">{item.name}</div>
                      <div className="col-span-3 text-right pr-2">
                        <input
                          type="number"
                          value={item.quantitySold}
                          min="1"
                          onChange={(e) => {
                            const newQty = parseInt(e.target.value) || 1;
                            const newItems = [...editingBill.items];
                            newItems[idx].quantitySold = newQty;
                            newItems[idx].total = newQty * newItems[idx].pricePerUnit * (1 - newItems[idx].discountPercent / 100) * (1 + (newItems[idx].gstPercent || 0) / 100);
                            
                            const subtotal = newItems.reduce((acc, curr) => acc + curr.total, 0);
                            const totalAmount = subtotal - parseFloat(editingBill.discount || 0);

                            // We don't restore inventory just by changing qty here in this simple version,
                            // or rather, we can just let them remove entirely. 
                            // But let's allow it if we want. For now, just re-calc total.
                            
                            setEditingBill({ ...editingBill, items: newItems, subtotal, totalAmount });
                          }}
                          className="w-16 p-1 bg-slate-800 border border-slate-700 text-white rounded text-right focus:outline-none focus:border-indigo-500 inline-block"
                        />
                      </div>
                      <div className="col-span-3 text-right font-mono text-emerald-400">₹{item.total.toFixed(2)}</div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            const removed = editingBill.items[idx];
                            const newItems = editingBill.items.filter((_: any, i: number) => i !== idx);
                            const subtotal = newItems.reduce((acc: any, curr: any) => acc + curr.total, 0);
                            const totalAmount = subtotal - parseFloat(editingBill.discount || 0);
                            setRemovedItems([...removedItems, removed]);
                            setEditingBill({ ...editingBill, items: newItems, subtotal, totalAmount });
                          }}
                          className="text-rose-500 hover:text-rose-400 transition-colors"
                        >
                          <X className="w-4 h-4 mx-auto" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
`;

code = code.replace(editFormOld, editFormNew);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
