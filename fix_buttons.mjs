import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

// For OCR
const ocrItemHeader = `
                        <div className="flex justify-between font-bold text-white">
                          <span>{idx+1}. {item.medicineName}</span>
                          <div className="flex gap-3 items-center">
                            <span className="text-emerald-400">₹{item.total || (item.quantity * item.purchaseRate)}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditImportType("OCR");
                                setEditImportIdx(idx);
                                setEditImportData({ ...item });
                              }}
                              className="text-slate-400 hover:text-indigo-400"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
`;

pm = pm.replace(
  /<div className="flex justify-between font-bold text-white">\s*<span>\{idx\+1\}\. \{item\.medicineName\}<\/span>\s*<span className="text-emerald-400">₹\{item\.total \|\| \(item\.quantity \* item\.purchaseRate\)\}<\/span>\s*<\/div>/,
  ocrItemHeader.trim()
);

// For Excel
const excelHeaders = `
                    <tr className="bg-slate-800/50 text-slate-400 font-bold">
                      <th className="p-2">Item Name</th>
                      <th>Batch ID</th>
                      <th>Expiry</th>
                      <th className="text-right">Qty</th>
                      <th className="text-right">Cost Rate</th>
                      <th className="text-right p-2">Retail Selling</th>
                      <th className="text-center">Action</th>
                    </tr>
`;

pm = pm.replace(
  /<tr className="bg-slate-800\/50 text-slate-400 font-bold">\s*<th className="p-2">Item Name<\/th>\s*<th>Batch ID<\/th>\s*<th>Expiry<\/th>\s*<th className="text-right">Qty<\/th>\s*<th className="text-right">Cost Rate<\/th>\s*<th className="text-right p-2">Retail Selling<\/th>\s*<\/tr>/,
  excelHeaders.trim()
);

const excelRow = `
                      <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-2 font-sans font-bold text-white">{row[0]}</td>
                        <td className="text-slate-300">{row[1]}</td>
                        <td className="text-slate-300">{row[2]}</td>
                        <td className="text-right font-bold text-slate-200">{row[3]}</td>
                        <td className="text-right text-slate-300">₹{row[4]}</td>
                        <td className="text-right p-2 font-bold text-emerald-400">₹{row[5]}</td>
                        <td className="text-center p-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditImportType("EXCEL");
                              setEditImportIdx(idx);
                              setEditImportData({
                                medicineName: row[0],
                                batchNumber: row[1],
                                expiryDate: row[2],
                                quantity: parseInt(row[3]) || 0,
                                purchaseRate: parseFloat(row[4]) || 0,
                                sellingPrice: parseFloat(row[5]) || 0
                              });
                            }}
                            className="text-slate-400 hover:text-indigo-400"
                          >
                            <Edit3 className="w-4 h-4 mx-auto" />
                          </button>
                        </td>
                      </tr>
`;

pm = pm.replace(
  /<tr key=\{idx\} className="hover:bg-slate-800\/30 transition-colors">\s*<td className="p-2 font-sans font-bold text-white">\{row\[0\]\}<\/td>\s*<td className="text-slate-300">\{row\[1\]\}<\/td>\s*<td className="text-slate-300">\{row\[2\]\}<\/td>\s*<td className="text-right font-bold text-slate-200">\{row\[3\]\}<\/td>\s*<td className="text-right text-slate-300">₹\{row\[4\]\}<\/td>\s*<td className="text-right p-2 font-bold text-emerald-400">₹\{row\[5\]\}<\/td>\s*<\/tr>/,
  excelRow.trim()
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
