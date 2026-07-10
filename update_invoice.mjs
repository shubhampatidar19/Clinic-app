import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const updatedTable = `
                  <tr className="border-b border-slate-300">
                    <th className="text-left pb-1">Item</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Unit</th>
                    <th className="text-right">Rate</th>
                    <th className="text-right">GST%</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {invoiceToPrint.items.map((item) => (
                    <tr key={item.medicineId + item.soldUnitType}>
                      <td className="py-1.5">
                        <div className="font-semibold text-slate-800">{item.name}</div>
                        <span className="text-[9px] text-slate-400">Batch: {item.batchNumber} (Exp: {item.expiryDate})</span>
                      </td>
                      <td className="text-center">{item.quantitySold}</td>
                      <td className="text-right uppercase text-[9px]">{item.soldUnitType}</td>
                      <td className="text-right">₹{item.pricePerUnit.toFixed(2)}</td>
                      <td className="text-right text-[9px]">{item.gstPercent || 0}%</td>
                      <td className="text-right font-bold text-slate-800">₹{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
`;

bs = bs.replace(
  /<tr className="border-b border-slate-300">\s*<th className="text-left pb-1">Item<\/th>[\s\S]*?<\/tbody>/,
  updatedTable.trim()
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
