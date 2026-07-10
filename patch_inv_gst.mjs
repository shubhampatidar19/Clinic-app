import fs from 'fs';
let code = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

// In newMed state init
code = code.replace(
  'sellingPrice: 2.0,',
  'sellingPrice: 2.0,\n    gstPercent: 0,'
);

code = code.replace(
  'sellingPrice: 2.0,',
  'sellingPrice: 2.0,\n      gstPercent: 0,'
);

// In new form
const newFormSellingPrice = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (Tablet)</label>
                  <input
                    type="number"
                    step="any"
                    value={newMed.sellingPrice}
                    onChange={(e) => setNewMed({ ...newMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>`;

const newFormGST = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (Tablet)</label>
                  <input
                    type="number"
                    step="any"
                    value={newMed.sellingPrice}
                    onChange={(e) => setNewMed({ ...newMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">GST (%)</label>
                  <input
                    type="number"
                    value={newMed.gstPercent || ""}
                    onChange={(e) => setNewMed({ ...newMed, gstPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>`;

code = code.replace(newFormSellingPrice, newFormGST);

// In edit form
const editFormSellingPrice = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.sellingPrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, sellingPrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>`;

const editFormGST = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.sellingPrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, sellingPrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">GST (%)</label>
                  <input
                    type="number"
                    value={editingMed.gstPercent || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, gstPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>`;

code = code.replace(editFormSellingPrice, editFormGST);

// Change grid columns from 3 to 4 if needed, or let them wrap
code = code.replace(
  '<div className="grid grid-cols-3 gap-3 mb-6">',
  '<div className="grid grid-cols-4 gap-3 mb-6">'
);
code = code.replace(
  '<div className="grid grid-cols-3 gap-4">',
  '<div className="grid grid-cols-4 gap-4">'
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', code);
