import fs from 'fs';
let inv = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

const supplierSelect = `
                <div>
                  <label className="block text-slate-400 font-semibold text-xs mb-1">Filter by Supplier / Company</label>
                  <select
                    value={orderSupplier}
                    onChange={(e) => setOrderSupplier(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 transition-colors text-xs"
                  >
                    <option value="ALL">All Suppliers</option>
                    {Array.from(new Set(medicines.map(m => m.company).filter(Boolean))).map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>
`;

inv = inv.replace(
  /<div>\s*<label className="block text-slate-400 font-semibold text-xs mb-1">Choose Pharma Supplier Partner<\/label>[\s\S]*?<\/select>\s*<\/div>/,
  supplierSelect.trim()
);

const itemMapping = `
                <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                  {lowStockItems.filter(m => orderSupplier === "ALL" || m.company === orderSupplier).length === 0 ? (
                    <p className="text-center text-xs text-slate-500 py-6">All items are fully stocked for this supplier.</p>
                  ) : (
                    lowStockItems.filter(m => orderSupplier === "ALL" || m.company === orderSupplier).map((med) => (
                      <div key={med.id} className="flex flex-col gap-2 p-2.5 bg-slate-800/40 rounded border border-slate-700 text-xs transition-colors">
                        <label className="flex justify-between items-center cursor-pointer">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={orderListChecked[med.id] || false}
                              onChange={(e) => {
                                setOrderListChecked({
                                  ...orderListChecked,
                                  [med.id]: e.target.checked
                                });
                              }}
                              className="rounded bg-slate-900 border-slate-600 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <div>
                              <span className="font-semibold text-slate-200">{med.name}</span>
                              <span className="text-[10px] text-slate-500 block font-mono">Current Stock: {med.currentStock} units</span>
                            </div>
                          </div>
                        </label>
                        {orderListChecked[med.id] && (
                          <div className="flex items-center justify-between pl-6">
                            <span className="text-[10px] text-slate-400 font-semibold">Order Qty:</span>
                            <input
                              type="number"
                              value={orderQuantities[med.id] !== undefined ? orderQuantities[med.id] : med.minimumStock * 3}
                              onChange={(e) => setOrderQuantities({ ...orderQuantities, [med.id]: parseInt(e.target.value) || 0 })}
                              className="w-20 p-1 bg-slate-900 border border-slate-700 text-white rounded text-center focus:outline-none focus:border-indigo-500 font-mono text-[10px]"
                            />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
`;

inv = inv.replace(
  /<div className="space-y-2 max-h-\[350px\] overflow-y-auto pr-1">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<div className="border-t border-slate-800 pt-4 space-y-3\.5">/,
  itemMapping.trim() + '\n              </div>\n            </div>\n\n            <div className="border-t border-slate-800 pt-4 space-y-3.5">'
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', inv);
