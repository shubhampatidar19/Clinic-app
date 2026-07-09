import fs from 'fs';
let inv = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

inv = inv.replace(
  '              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">\n                <div>\n                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>',
  '              <div className="grid grid-cols-4 gap-4 border-t border-slate-800 pt-4">\n                <div>\n                  <label className="block text-slate-400 font-semibold mb-1">Current Stock</label>\n                  <input\n                    type="number" required\n                    value={editingMed.currentStock || 0}\n                    onChange={(e) => setEditingMed({ ...editingMed, currentStock: parseInt(e.target.value) || 0 })}\n                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"\n                  />\n                </div>\n                <div>\n                  <label className="block text-slate-400 font-semibold mb-1">Min Stock Limit</label>\n                  <input\n                    type="number" required\n                    value={editingMed.minimumStock || 0}\n                    onChange={(e) => setEditingMed({ ...editingMed, minimumStock: parseInt(e.target.value) || 0 })}\n                    className="w-full p-2.5 bg-slate-800 border border-slate-700 text-white font-mono rounded-xl focus:outline-none focus:border-indigo-500"\n                  />\n                </div>\n                <div>\n                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>'
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', inv);
