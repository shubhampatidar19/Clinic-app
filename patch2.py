import re

with open('src/components/PurchaseModule.tsx', 'r') as f:
    content = f.read()

# Update SAMPLE_OCR_INVOICE_TXT
target_sample = r"""const SAMPLE_OCR_INVOICE_TXT = `MAX PHARMACEUTICALS DISTRIBUTORS.*?GRAND TOTAL INVOICE: ₹30,800\.00`;"""
repl_sample = """const SAMPLE_OCR_INVOICE_TXT = `GOLDI MEDICAL AGENCIES
DHAR CHIKHALDA MARG KUKSHI DIST. DHAR
Invoice No: R001289
Date: 12-06-2026
M/s GAYATRI MEDICAL STORES AJANDA

S. Product name BATCH Qty FREE M.R.P RATE PACK EXP Sch% Sgst Cgst Amount
1. ORACOOL GEL 042628 10.00 2.00 46.00 19.00 10 GM 3/28 0.00 2.50 2.50 190.00
2. FOOTTREAT CREAM 0226112 1.70 0.30 85.00 28.00 25 GM 1/28 0.00 2.50 2.50 47.60
3. MULTIBLIST SYP SWF-26A01 5.00 0.00 145.00 44.00 200 ML 12/27 0.00 2.50 2.50 220.00

TOTAL SUB TOTAL 4635.60
DISCOUNT 370.85
CGST 106.62
SGST 106.62
GRAND TOTAL 4528.00`;"""
content = re.sub(target_sample, repl_sample, content, flags=re.DOTALL)

# Update newItem state
content = content.replace("""    expiryDate: "2027-12-31",
    boxToStrips: 10,
    stripToTablets: 10,
    purchaseUnit: "STRIP" as "BOX" | "STRIP" | "TABLET",
    quantity: 10,""", """    expiryDate: "2027-12-31",
    boxToStrips: 10,
    stripToTablets: 10,
    pack: "10 TAB",
    purchaseUnit: "STRIP" as "BOX" | "STRIP" | "TABLET",
    quantity: 10,""")

# Update reset newItem
content = content.replace("""      expiryDate: "2027-12-31",
      boxToStrips: 10,
      stripToTablets: 10,
      purchaseUnit: "STRIP",
      quantity: 10,""", """      expiryDate: "2027-12-31",
      boxToStrips: 10,
      stripToTablets: 10,
      pack: "10 TAB",
      purchaseUnit: "STRIP",
      quantity: 10,""")

# Update editImportData mapping in OCR mapping
content = content.replace("""      category: (item.category as string) || "Tablets",
      rackNumber: item.rackNumber || "Rack-A",
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate || "2027-12-31",
      boxToStrips: item.boxToStrips || 10,
      stripToTablets: item.stripToTablets || 10,
      purchaseUnit: "STRIP",
      quantity: item.quantity,""", """      category: (item.category as string) || "Tablets",
      rackNumber: item.rackNumber || "Rack-A",
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate || "2027-12-31",
      boxToStrips: item.boxToStrips || 10,
      stripToTablets: item.stripToTablets || 10,
      pack: item.pack || "10 TAB",
      purchaseUnit: "STRIP",
      quantity: item.quantity,""")

# Update editImportData mapping in Excel mapping
content = content.replace("""      expiryDate: row[2],
      boxToStrips: 10,
      stripToTablets: 10,
      purchaseUnit: "TABLET",
      quantity: parseInt(row[3]) || 0,""", """      expiryDate: row[2],
      boxToStrips: 10,
      stripToTablets: 10,
      pack: row[6] || "10 TAB",
      purchaseUnit: "TABLET",
      quantity: parseInt(row[3]) || 0,""")

# Update editImportData filling from OCR
content = content.replace("""                                batchNumber: item.batchNumber,
                                expiryDate: item.expiryDate || "2027-12-31",
                                quantity: item.quantity,
                                purchaseRate: item.purchaseRate,
                                sellingPrice: item.sellingPrice,
                                mrp: item.mrp,""", """                                batchNumber: item.batchNumber,
                                expiryDate: item.expiryDate || "2027-12-31",
                                pack: item.pack || "10 TAB",
                                quantity: item.quantity,
                                freeQuantity: item.freeQuantity || 0,
                                purchaseRate: item.purchaseRate,
                                sellingPrice: item.sellingPrice,
                                mrp: item.mrp,""")

# Update editImportData filling from EXCEL mapping
content = content.replace("""                                batchNumber: row[1],
                                expiryDate: row[2],
                                quantity: parseInt(row[3]) || 0,
                                purchaseRate: parseFloat(row[4]) || 0,
                                sellingPrice: parseFloat(row[5]) || 0,
                                mrp: parseFloat(row[5]) || 0,""", """                                batchNumber: row[1],
                                expiryDate: row[2],
                                pack: row[6] || "10 TAB",
                                quantity: parseInt(row[3]) || 0,
                                freeQuantity: parseInt(row[7]) || 0,
                                purchaseRate: parseFloat(row[4]) || 0,
                                sellingPrice: parseFloat(row[5]) || 0,
                                mrp: parseFloat(row[5]) || 0,""")

# Handle saving editImportData back to EXCEL array
content = content.replace("""                  editImportData.expiryDate,
                  editImportData.quantity.toString(),
                  editImportData.purchaseRate.toString(),
                  editImportData.sellingPrice.toString()
                ];""", """                  editImportData.expiryDate,
                  editImportData.quantity.toString(),
                  editImportData.purchaseRate.toString(),
                  editImportData.sellingPrice.toString(),
                  editImportData.pack,
                  editImportData.freeQuantity.toString()
                ];""")

# Update manual entry table header
content = content.replace("""                      <th className="py-2 px-4 text-left border-b border-slate-700">Item Name</th>
                      <th className="py-2 px-4 text-left border-b border-slate-700">Batch</th>
                      <th className="py-2 px-4 text-left border-b border-slate-700">Exp</th>
                      <th className="py-2 px-4 text-center border-b border-slate-700">Qty</th>
                      <th className="py-2 px-4 text-center border-b border-slate-700">Bonus</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">Cost</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">MRP</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">Action</th>""", """                      <th className="py-2 px-4 text-left border-b border-slate-700">Item Name</th>
                      <th className="py-2 px-4 text-left border-b border-slate-700">Batch</th>
                      <th className="py-2 px-4 text-left border-b border-slate-700">Exp</th>
                      <th className="py-2 px-4 text-left border-b border-slate-700">Pack</th>
                      <th className="py-2 px-4 text-center border-b border-slate-700">Qty</th>
                      <th className="py-2 px-4 text-center border-b border-slate-700">Free</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">Rate</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">MRP</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">Sch%</th>
                      <th className="py-2 px-4 text-right border-b border-slate-700">Action</th>""")

# Update manual entry table body
target_tr = r"""                      <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-sans font-bold text-white">
                          {item.medicineName} <span className="text-\[10px\] font-normal font-mono bg-slate-700 px-1\.5 py-0\.5 rounded text-slate-300 uppercase">{item.purchaseUnit}</span>
                        </td>
                        <td className="text-slate-300">{item.batchNumber}</td>
                        <td className="text-slate-300">{item.expiryDate}</td>
                        <td className="text-center font-bold text-slate-300">{item.quantity}</td>
                        <td className="text-center text-emerald-400 font-bold bg-emerald-500/10 rounded-sm">\+{item.freeQuantity} free</td>
                        <td className="text-right font-mono text-slate-300">₹{item.purchaseRate.toFixed\(2\)}</td>
                        <td className="text-right font-mono text-slate-300">₹{item.mrp.toFixed\(2\)}</td>
                        <td className="text-right">"""
                        
repl_tr = """                      <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-sans font-bold text-white">
                          {item.medicineName}
                        </td>
                        <td className="text-slate-300">{item.batchNumber}</td>
                        <td className="text-slate-300">{item.expiryDate}</td>
                        <td className="text-slate-300">{item.pack}</td>
                        <td className="text-center font-bold text-slate-300">{item.quantity}</td>
                        <td className="text-center text-emerald-400 font-bold bg-emerald-500/10 rounded-sm">{item.freeQuantity}</td>
                        <td className="text-right font-mono text-slate-300">₹{item.purchaseRate.toFixed(2)}</td>
                        <td className="text-right font-mono text-slate-300">₹{item.mrp.toFixed(2)}</td>
                        <td className="text-right font-mono text-slate-300">{item.discountPercent}%</td>
                        <td className="text-right">"""
content = re.sub(target_tr, repl_tr, content)

with open('src/components/PurchaseModule.tsx', 'w') as f:
    f.write(content)

