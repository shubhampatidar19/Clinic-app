import fs from 'fs';
let code = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

// Add gstPercent to state
code = code.replace(
  'sellingPrice: 15,',
  'sellingPrice: 15,\n    gstPercent: 0,'
);

// Make optional
const genNameOld = `<label className="block text-slate-400 font-semibold mb-1">Generic Name / Composition</label>
                <input
                  type="text"
                  required`;
const genNameNew = `<label className="block text-slate-400 font-semibold mb-1">Generic Name (Optional)</label>
                <input
                  type="text"`;
code = code.replace(genNameOld, genNameNew);

const brandOld = `<label className="block text-slate-400 font-semibold mb-1">Brand / Manufacturer</label>
                <input
                  type="text"
                  required`;
const brandNew = `<label className="block text-slate-400 font-semibold mb-1">Brand (Optional)</label>
                <input
                  type="text"`;
code = code.replace(brandOld, brandNew);

// We should also ensure the form allows gstPercent input. Let's find a good spot, maybe replacing initialStock? 
// No, let's just add it near sellingPrice.
const spOld = `<div>
                <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={instantMed.sellingPrice}
                  onChange={(e) => setInstantMed({ ...instantMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>`;
const spNew = `<div>
                <label className="block text-slate-400 font-semibold mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={instantMed.sellingPrice}
                  onChange={(e) => setInstantMed({ ...instantMed, sellingPrice: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-emerald-400 font-bold rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">GST (%)</label>
                <input
                  type="number"
                  value={instantMed.gstPercent || ""}
                  onChange={(e) => setInstantMed({ ...instantMed, gstPercent: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>`;

code = code.replace(spOld, spNew);

fs.writeFileSync('src/components/BillingSystem.tsx', code);
