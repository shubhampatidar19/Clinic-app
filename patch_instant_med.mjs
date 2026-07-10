import fs from 'fs';
let code = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const target = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price</label>
                  <input
                    type="number"
                    step="any"
                    value={instantMed.sellingPrice}
                    onChange={(e) => setInstantMed({ ...instantMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>`;

const replacement = `                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Selling Price</label>
                  <input
                    type="number"
                    step="any"
                    value={instantMed.sellingPrice}
                    onChange={(e) => setInstantMed({ ...instantMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="mt-2">
                <label className="block text-slate-400 font-semibold mb-1">GST Tax Rate (%)</label>
                <input
                  type="number"
                  value={instantMed.gstPercent}
                  onChange={(e) => setInstantMed({ ...instantMed, gstPercent: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 text-white rounded font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/BillingSystem.tsx', code);
