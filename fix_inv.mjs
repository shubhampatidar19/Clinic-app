import fs from 'fs';
let inv = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

if (!inv.includes('onUpdateMedicine?:')) {
  inv = inv.replace(
    '  onDeleteMedicine: (id: string) => void;\n}',
    '  onDeleteMedicine: (id: string) => void;\n  onUpdateMedicine?: (id: string, updatedData: Partial<Medicine>) => void;\n}'
  );
  inv = inv.replace(
    '  onDeleteMedicine\n}: InventoryPharmacyProps) {',
    '  onDeleteMedicine,\n  onUpdateMedicine\n}: InventoryPharmacyProps) {'
  );
  
  const invState = `
  const [showEditMedForm, setShowEditMedForm] = useState(false);
  const [editingMed, setEditingMed] = useState<any>({});
`;

  inv = inv.replace(
    '  const [newMed, setNewMed] = useState({',
    invState + '\n  const [newMed, setNewMed] = useState({'
  );

  inv = inv.replace(
    '<Trash2 className="w-4 h-4" />',
    '<Trash2 className="w-4 h-4" />\n                        </button>\n                        <button\n                          onClick={() => {\n                            setEditingMed(med);\n                            setShowEditMedForm(true);\n                          }}\n                          className="p-1.5 hover:bg-indigo-500/10 text-slate-500 hover:text-indigo-400 rounded-lg transition-colors ml-1"\n                        >\n                          <Edit3 className="w-4 h-4" />'
  );

  const editModal = `
      {showEditMedForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-lg font-bold text-white mb-6">Edit Medicine Details</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateMedicine && editingMed.id) {
                onUpdateMedicine(editingMed.id, editingMed);
              }
              setShowEditMedForm(false);
            }} className="space-y-5">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Medicine Trade Name</label>
                  <input
                    type="text" required
                    value={editingMed.name || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Generic Content Name</label>
                  <input
                    type="text" required
                    value={editingMed.genericName || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, genericName: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand</label>
                  <input
                    type="text" required
                    value={editingMed.brand || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, brand: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Drug Category</label>
                  <select
                    value={editingMed.category || "Tablets"}
                    onChange={(e) => setEditingMed({ ...editingMed, category: e.target.value as MedicineCategory })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  >
                    {Object.values(MedicineCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-4">
                 <div>
                  <label className="block text-slate-400 font-semibold mb-1">Purchase Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.purchasePrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, purchasePrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">MRP (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.mrp || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, mrp: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                  <input
                    type="number" step="any" required
                    value={editingMed.sellingPrice || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, sellingPrice: parseFloat(e.target.value) })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editingMed.batchNumber || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, batchNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                  <input
                    type="date" required
                    value={editingMed.expiryDate || ""}
                    onChange={(e) => setEditingMed({ ...editingMed, expiryDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEditMedForm(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
                >
                  Cancel Edit
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
`;

  inv = inv.replace(
    '    </div>\n  );\n}\n',
    editModal + '\n    </div>\n  );\n}\n'
  );
  
  fs.writeFileSync('src/components/InventoryPharmacy.tsx', inv);
}
