import re

with open('src/components/PurchaseModule.tsx', 'r') as f:
    content = f.read()

target_edit1 = r"""                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editImportData.batchNumber \|\| ""}
                    onChange={\(e\) => setEditImportData\(\{ \.\.\.editImportData, batchNumber: e.target.value \}\)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                  <input
                    type="text" required placeholder="YYYY-MM-DD"
                    value={editImportData.expiryDate \|\| ""}
                    onChange={\(e\) => setEditImportData\(\{ \.\.\.editImportData, expiryDate: e.target.value \}\)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                  <input
                    type="number" required
                    value={editImportData.quantity \|\| ""}
                    onChange={\(e\) => setEditImportData\(\{ \.\.\.editImportData, quantity: parseInt\(e.target.value\) \|\| 0 \}\)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>"""
                
repl_edit1 = """                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Batch Number</label>
                  <input
                    type="text" required
                    value={editImportData.batchNumber || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, batchNumber: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Expiry Date</label>
                  <input
                    type="text" required placeholder="YYYY-MM-DD"
                    value={editImportData.expiryDate || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, expiryDate: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={editImportData.pack || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, pack: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                  <input
                    type="number" required
                    value={editImportData.quantity || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Free Qty</label>
                  <input
                    type="number"
                    value={editImportData.freeQuantity || ""}
                    onChange={(e) => setEditImportData({ ...editImportData, freeQuantity: parseInt(e.target.value) || 0 })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>"""
                
content = re.sub(target_edit1, repl_edit1, content)

with open('src/components/PurchaseModule.tsx', 'w') as f:
    f.write(content)
