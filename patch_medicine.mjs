import fs from 'fs';

let code = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

// 1. Remove required check in handleAddSubmit
// Original: if (!newMed.name.trim() || !newMed.genericName.trim() || !newMed.batchNumber.trim()) return;
code = code.replace(
  'if (!newMed.name.trim() || !newMed.genericName.trim() || !newMed.batchNumber.trim()) return;',
  'if (!newMed.name.trim() || !newMed.batchNumber.trim()) return;'
);

// 2. Remove 'required' from Add Form inputs
const genericAddPattern = `<label className="block text-slate-400 font-semibold mb-1">Generic Name / Composition</label>
                <input
                  type="text"
                  required`;
const genericAddReplacement = `<label className="block text-slate-400 font-semibold mb-1">Generic Name / Composition (Optional)</label>
                <input
                  type="text"`;
code = code.replace(genericAddPattern, genericAddReplacement);

const brandAddPattern = `<label className="block text-slate-400 font-semibold mb-1">Brand Name / Manufacturer</label>
                <input
                  type="text"
                  required`;
const brandAddReplacement = `<label className="block text-slate-400 font-semibold mb-1">Brand Name / Manufacturer (Optional)</label>
                <input
                  type="text"`;
code = code.replace(brandAddPattern, brandAddReplacement);

// 3. Remove 'required' from Edit Form inputs
const genericEditPattern = `<label className="block text-slate-400 font-semibold mb-1">Generic Content Name</label>
                  <input
                    type="text" required`;
const genericEditReplacement = `<label className="block text-slate-400 font-semibold mb-1">Generic Content Name (Optional)</label>
                  <input
                    type="text"`;
code = code.replace(genericEditPattern, genericEditReplacement);

const brandEditPattern = `<label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand</label>
                  <input
                    type="text" required`;
const brandEditReplacement = `<label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand (Optional)</label>
                  <input
                    type="text"`;
code = code.replace(brandEditPattern, brandEditReplacement);

// Just in case the format is slightly different
code = code.replace('label className="block text-slate-400 font-semibold mb-1">Generic Content Name</label>\n                  <input\n                    type="text" required', 
                    'label className="block text-slate-400 font-semibold mb-1">Generic Content Name (Optional)</label>\n                  <input\n                    type="text"');
code = code.replace('label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand</label>\n                  <input\n                    type="text" required', 
                    'label className="block text-slate-400 font-semibold mb-1">Manufacturing Brand (Optional)</label>\n                  <input\n                    type="text"');

fs.writeFileSync('src/components/InventoryPharmacy.tsx', code);
