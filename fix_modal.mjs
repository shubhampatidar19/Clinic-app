import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

const unifiedModal = `
      {editImportType && editImportData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60] text-xs overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-lg font-bold text-white mb-6">Verify & Edit Imported Medicine</h4>
            
            <div className="mb-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <label className="block text-indigo-300 font-bold mb-2">Map to Existing Inventory Medicine (Optional)</label>
              <select
                onChange={(e) => {
                  const mId = e.target.value;
                  if (!mId) return;
                  const found = medicines.find(m => m.id === mId);
                  if (found) {
                    setEditImportData({
                      ...editImportData,
                      medicineName: found.name,
                      genericName: found.genericName,
                      brand: found.brand,
                      company: found.company,
                      category: found.category,
                      mrp: found.mrp,
                      sellingPrice: found.sellingPrice,
                      boxToStrips: found.boxToStrips,
                      stripToTablets: found.stripToTablets,
                    });
                  }
                }}
                className="w-full p-2.5 bg-slate-800 border border-indigo-500/50 text-white rounded-lg focus:outline-none focus:border-indigo-400"
              >
                <option value="">-- Select to Auto-fill Existing Medicine Details --</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.company}) - Stock: {m.currentStock}</option>
                ))}
              </select>
              <p className="mt-2 text-[10px] text-slate-400">If you leave this empty or manually type the name below, a new medicine record will be created in inventory.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (editImportType === "OCR") {
                const newItems = [...parsedDataPreview.items];
                newItems[editImportIdx] = editImportData;
                setParsedDataPreview({ ...parsedDataPreview, items: newItems });
              } else if (editImportType === "EXCEL") {
                const newRows = [...excelPreviewRows];
                newRows[editImportIdx] = [
                  editImportData.medicineName,
                  editImportData.batchNumber,
                  editImportData.expiryDate,
                  editImportData.quantity.toString(),
                  editImportData.purchaseRate.toString(),
                  editImportData.sellingPrice.toString()
                ];
                setExcelPreviewRows(newRows);
              }
              setEditImportType(null);
            }} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Medicine Name</label>
                  <input
                    type="text" required
                    value={editImportData.medicineName || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, medicineName: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editImportData.batchNumber || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, batchNumber: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-4">
                 <div>
                  <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                  <input
                    type="number" required
                    value={editImportData.quantity || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Rate (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editImportData.purchaseRate || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, purchaseRate: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editImportData.sellingPrice || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditImportType(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Verified Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
`;

pm = pm.replace(
  '      {showViewPurchase && viewingPurchase && (',
  unifiedModal + '\n      {showViewPurchase && viewingPurchase && ('
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
