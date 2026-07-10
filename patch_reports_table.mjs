import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

const tableSection = `

      {/* Sales Invoices List */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm mt-6">
        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 mb-4">
          <Layers className="w-4 h-4 text-indigo-500" /> POS Sales Invoices
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-3 font-semibold text-slate-600">Invoice No</th>
                <th className="p-3 font-semibold text-slate-600">Date</th>
                <th className="p-3 font-semibold text-slate-600">Customer</th>
                <th className="p-3 font-semibold text-slate-600">Items</th>
                <th className="p-3 font-semibold text-slate-600 text-right">Total (₹)</th>
                <th className="p-3 font-semibold text-slate-600 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBills.length > 0 ? (
                filteredBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono text-indigo-600 font-semibold">{bill.billNumber}</td>
                    <td className="p-3 text-slate-600">{new Date(bill.dateTime).toLocaleString()}</td>
                    <td className="p-3 text-slate-800 font-medium">{bill.patientName || 'Walk-in'}</td>
                    <td className="p-3 text-slate-500">{bill.items.length} items</td>
                    <td className="p-3 text-right font-bold text-slate-800">₹{bill.totalAmount.toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => { setViewingBill(bill); setShowViewBill(true); }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="View Bill"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { setEditingBill(bill); setShowEditBill(true); }}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                          title="Edit Bill"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleExportSingleBill(bill)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors"
                          title="Export Single Bill CSV"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">
                    No sales invoices found for the selected date range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
`;

code = code.replace(
  '      {showViewBill && viewingBill && (',
  tableSection + '\n      {showViewBill && viewingBill && ('
);

// Define handleExportSingleBill
const exportFn = `
  const handleExportSingleBill = (bill: Bill) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Item Name,Batch,Expiry,Unit,Quantity,Rate,Discount %,GST %,Total\\n";
    
    bill.items.forEach((item) => {
      csvContent += \`\${item.name},\${item.batchNumber},\${item.expiryDate},\${item.soldUnitType},\${item.quantitySold},\${item.pricePerUnit.toFixed(2)},\${item.discountPercent},\${item.gstPercent || 0},\${item.total.toFixed(2)}\\n\`;
    });
    
    csvContent += \`\\nSubtotal,,,,,,,,\${bill.subtotal.toFixed(2)}\\n\`;
    csvContent += \`Discount,,,,,,,,\${bill.discount.toFixed(2)}\\n\`;
    csvContent += \`Tax,,,,,,,,\${bill.tax.toFixed(2)}\\n\`;
    csvContent += \`Grand Total,,,,,,,,\${bill.totalAmount.toFixed(2)}\\n\`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", \`Invoice_\${bill.billNumber}.csv\`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
`;

code = code.replace(
  '  // Export to spreadsheet simulation',
  exportFn + '\n  // Export to spreadsheet simulation'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
