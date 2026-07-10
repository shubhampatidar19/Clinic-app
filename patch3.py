import re

with open('src/components/PurchaseModule.tsx', 'r') as f:
    content = f.read()

# Update Add Manual Item form
target_form1 = r"""              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchased Quantity</label>
                <input
                  type="number"
                  value={newItem.quantity}
                  onChange={\(e\) => setNewItem\(\{ \.\.\.newItem, quantity: parseInt\(e.target.value\) \|\| 0 \}\)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>"""
              
repl_form1 = """              <div>
                <label className="block text-slate-400 font-semibold mb-1">Pack Size</label>
                <input
                  type="text"
                  placeholder="e.g. 10 TAB"
                  value={newItem.pack}
                  onChange={(e) => setNewItem({ ...newItem, pack: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Quantity</label>
                <input
                  type="number"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>"""

content = re.sub(target_form1, repl_form1, content)


target_form2 = r"""              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchase Rate \(per Unit\)</label>"""
                
repl_form2 = """              <div>
                <label className="block text-slate-400 font-semibold mb-1">Free Qty (Scheme)</label>
                <input
                  type="number"
                  value={newItem.freeQuantity}
                  onChange={(e) => setNewItem({ ...newItem, freeQuantity: parseInt(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchase Rate (Rate)</label>"""
                
content = re.sub(target_form2, repl_form2, content)

target_form3 = r"""              <div>
                <label className="block text-slate-400 font-semibold mb-1">Applied GST tax rate \(%\)</label>"""
                
repl_form3 = """              <div>
                <label className="block text-slate-400 font-semibold mb-1">Scheme Disc (Sch%)</label>
                <input
                  type="number"
                  value={newItem.discountPercent}
                  onChange={(e) => setNewItem({ ...newItem, discountPercent: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-mono transition-colors"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">GST tax rate (%)</label>"""
                
content = re.sub(target_form3, repl_form3, content)

# Remove Purchase Unit packing select as it's repetitive and replaced by pack
target_form4 = r"""              <div>
                <label className="block text-slate-400 font-semibold mb-1">Purchase Unit packing</label>
                <select
                  value={newItem.purchaseUnit}
                  onChange={\(e\) => setNewItem\(\{ \.\.\.newItem, purchaseUnit: e.target.value as "BOX" \| "STRIP" \| "TABLET" \}\)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500 font-semibold transition-colors"
                >
                  <option value="BOX">Complete Box</option>
                  <option value="STRIP">Single Strip</option>
                  <option value="TABLET">Loose Tablet/Unit</option>
                </select>
              </div>"""
content = re.sub(target_form4, "", content)

# Remove Purchase Unit packing from edit preview list
content = content.replace("""<span>Unit: <strong className="text-slate-300">{item.purchaseUnit}</strong></span>""", """<span>Pack: <strong className="text-slate-300">{item.pack}</strong></span>""")

with open('src/components/PurchaseModule.tsx', 'w') as f:
    f.write(content)

