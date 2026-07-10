with open('src/components/PurchaseModule.tsx', 'r') as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1

for i, line in enumerate(lines):
    if '{/* Item addition module */}' in line:
        start_idx = i
    if start_idx != -1 and i > start_idx and 'className="col-span-2"' in line and 'Item Name' in lines[i+1]:
        end_idx = i + 9
        break

print(start_idx, end_idx)

if start_idx != -1 and end_idx != -1:
    replacement = """          {/* Item addition module */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm space-y-4">
            <h5 className="text-xs font-extrabold text-white uppercase tracking-wider">Add Invoice Medicine Line</h5>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="col-span-2 relative">
                <label className="block text-slate-400 font-semibold mb-1">Item Name (Search or Add New)</label>
                <input
                  type="text"
                  placeholder="Search existing or enter new item..."
                  value={newItem.medicineName}
                  onChange={(e) => {
                    setNewItem({ ...newItem, medicineName: e.target.value });
                    setShowItemSearch(true);
                  }}
                  onFocus={() => setShowItemSearch(true)}
                  onBlur={() => setTimeout(() => setShowItemSearch(false), 200)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
                {showItemSearch && newItem.medicineName && (
                  <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {medicines.filter(m => m.name.toLowerCase().includes(newItem.medicineName.toLowerCase())).map(m => (
                      <div
                        key={m.id}
                        className="p-2 hover:bg-slate-700 cursor-pointer text-white border-b border-slate-700/50 last:border-0 flex justify-between items-center"
                        onClick={() => {
                          setShowItemSearch(false);
                          setNewItem({
                            ...newItem,
                            medicineName: m.name,
                            genericName: m.genericName,
                            brand: m.brand,
                            company: m.company,
                            category: m.category,
                            mrp: m.mrp,
                            sellingPrice: m.sellingPrice,
                            boxToStrips: m.boxToStrips,
                            stripToTablets: m.stripToTablets,
                            gstPercent: m.gstPercent || 12,
                            purchaseRate: m.purchasePrice
                          });
                        }}
                      >
                        <div>
                           <div className="font-bold text-sm text-indigo-300">{m.name}</div>
                           <div className="text-slate-400 text-[10px]">{m.genericName} | {m.company}</div>
                        </div>
                        <div className="text-right">
                           <div className="text-emerald-400 font-mono text-xs">MRP: ₹{m.mrp}</div>
                           <div className="text-slate-400 text-[10px]">Stock: {m.currentStock}</div>
                        </div>
                      </div>
                    ))}
                    {medicines.filter(m => m.name.toLowerCase().includes(newItem.medicineName.toLowerCase())).length === 0 && (
                      <div className="p-2 text-slate-400 text-center italic text-xs">Press tab to continue with new item.</div>
                    )}
                  </div>
                )}
              </div>
"""
    lines[start_idx:end_idx+1] = [replacement]
    with open('src/components/PurchaseModule.tsx', 'w') as f:
        f.writelines(lines)
    print("Success")
else:
    print("Failed")
