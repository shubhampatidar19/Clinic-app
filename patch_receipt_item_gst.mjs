import fs from 'fs';
let code = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const target = `                      <td className="py-1.5">
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <span className="text-[9px] text-slate-400">Batch: {item.batchNumber} (Exp: {item.expiryDate})</span>
                      </td>`;

const replacement = `                      <td className="py-1.5">
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <span className="text-[9px] text-slate-400 block">Batch: {item.batchNumber} (Exp: {item.expiryDate})</span>
                        {(item.gstAmount || 0) > 0 && <span className="text-[8px] text-slate-500 block">Incl. GST: ₹{(item.gstAmount || 0).toFixed(2)} ({item.gstPercent || 0}%)</span>}
                      </td>`;

code = code.replace(target, replacement);

fs.writeFileSync('src/components/BillingSystem.tsx', code);
