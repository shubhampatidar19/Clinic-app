import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

const replacement = `
          {/* Item addition module */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm space-y-4">
            <h5 className="text-xs font-extrabold text-white uppercase tracking-wider">Add Invoice Medicine Line</h5>

            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-4 text-xs">
              <label className="block text-indigo-300 font-bold mb-2">Select Existing Inventory Medicine (Optional)</label>
              <select
                onChange={(e) => {
                  const mId = e.target.value;
                  if (!mId) return;
                  const found = medicines.find(m => m.id === mId);
                  if (found) {
                    setNewItem({
                      ...newItem,
                      medicineName: found.name,
                      genericName: found.genericName,
                      brand: found.brand,
                      company: found.company,
                      category: found.category,
                      mrp: found.mrp,
                      sellingPrice: found.sellingPrice,
                      boxToStrips: found.boxToStrips,
                      stripToTablets: found.stripToTablets,
                      purchaseRate: found.purchasePrice
                    });
                  }
                }}
                className="w-full p-2.5 bg-slate-800 border border-indigo-500/50 text-white rounded-lg focus:outline-none focus:border-indigo-400"
              >
                <option value="">-- Type name below for new item OR select from inventory --</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.company}) - Stock: {m.currentStock}</option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
`;

pm = pm.replace(
  /\{\/\* Item addition module \*\/\}\s*<div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm space-y-4">\s*<h5 className="text-xs font-extrabold text-white uppercase tracking-wider">Add Invoice Medicine Line<\/h5>\s*<div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">/,
  replacement.trim() + '\n'
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
