import fs from 'fs';
let inv = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

const additionalState = `
  const [manualAddSearch, setManualAddSearch] = useState("");
`;

inv = inv.replace(
  'const [orderSupplier, setOrderSupplier] = useState("ALL");',
  'const [orderSupplier, setOrderSupplier] = useState("ALL");\n' + additionalState
);

const manualAddSection = `
                <div className="pt-2 border-t border-slate-800">
                  <label className="block text-slate-400 font-semibold text-xs mb-1">Manually Add to Order</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search medicine to add..."
                      value={manualAddSearch}
                      onChange={(e) => setManualAddSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 text-xs"
                    />
                    {manualAddSearch && (
                      <div className="absolute top-full left-0 right-0 mt-1 max-h-32 overflow-y-auto bg-slate-800 border border-slate-700 rounded shadow-xl z-10">
                        {activeMeds
                          .filter(m => m.name.toLowerCase().includes(manualAddSearch.toLowerCase()) || m.genericName.toLowerCase().includes(manualAddSearch.toLowerCase()))
                          .map(m => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setOrderListChecked({ ...orderListChecked, [m.id]: true });
                                if (!orderQuantities[m.id]) {
                                  setOrderQuantities({ ...orderQuantities, [m.id]: m.minimumStock * 3 || 10 });
                                }
                                setManualAddSearch("");
                              }}
                              className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors"
                            >
                              <div className="font-bold">{m.name}</div>
                              <div className="text-[10px] opacity-80">Stock: {m.currentStock}</div>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
`;

inv = inv.replace(
  /\{Array\.from\(new Set\(medicines\.map\(m => m\.company\)\.filter\(Boolean\)\)\)\.map\(company => \(\s*<option key=\{company\} value=\{company\}>\{company\}<\/option>\s*\)\)\}\s*<\/select>\s*<\/div>/,
  `{Array.from(new Set(medicines.map(m => m.company).filter(Boolean))).map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>` + "\n" + manualAddSection
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', inv);
