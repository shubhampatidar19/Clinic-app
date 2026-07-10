import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

const newExports = `
  const handleExportSalesGroupWise = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Bill Number,Date,Customer Name,Group (Category),Item Name,Quantity,Sold Unit,Rate,Total\\n";

    filteredBills.forEach((b) => {
      b.items.forEach(item => {
        const med = medicines.find(m => m.id === item.medicineId);
        const group = med ? med.category : "Unknown";
        csvContent += \`\${b.billNumber},\${new Date(b.dateTime).toLocaleString()},\${b.patientName},\${group},\${item.name},\${item.quantitySold},\${item.soldUnitType},\${(item.total / item.quantitySold).toFixed(2)},\${item.total.toFixed(2)}\\n\`;
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", \`Sales_GroupWise_\${reportRange}_\${new Date().toISOString().split("T")[0]}.csv\`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPurchasesGroupWise = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Invoice Number,Date,Dealer Name,Group (Category),Item Name,Quantity,Purchase Unit,Rate,Total\\n";

    filteredPurchases.forEach((p) => {
      p.items.forEach(item => {
        csvContent += \`\${p.invoiceNumber},\${new Date(p.purchaseDate).toLocaleString()},\${p.dealerName},\${item.category || 'Unknown'},\${item.medicineName},\${item.quantity},\${item.purchaseUnit},\${item.purchaseRate.toFixed(2)},\${item.total.toFixed(2)}\\n\`;
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", \`Purchases_GroupWise_\${reportRange}_\${new Date().toISOString().split("T")[0]}.csv\`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
`;

code = code.replace(
  '  // Export to spreadsheet simulation',
  newExports + '\n  // Export to spreadsheet simulation'
);

const newButtons = `
          <div className="flex gap-2">
            <button
              onClick={handleExportExcel}
              disabled={filteredBills.length === 0}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Sales CSV</span>
            </button>
            <button
              onClick={handleExportSalesGroupWise}
              disabled={filteredBills.length === 0}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Sales Group-wise</span>
            </button>
          </div>
          
          <div className="flex gap-2 mt-2 sm:mt-0">
            <button
              onClick={() => {
                let csvContent = "data:text/csv;charset=utf-8,";
                csvContent += "Invoice Number,Date,Dealer Name,Total Amount\\n";

                filteredPurchases.forEach((p) => {
                  csvContent += \`\${p.invoiceNumber},\${new Date(p.purchaseDate).toLocaleString()},\${p.dealerName},\${p.totalAmount}\\n\`;
                });

                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", \`Purchase_Report_\${reportRange}_\${new Date().toISOString().split("T")[0]}.csv\`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              disabled={filteredPurchases.length === 0}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Purchases CSV</span>
            </button>
            <button
              onClick={handleExportPurchasesGroupWise}
              disabled={filteredPurchases.length === 0}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Purchases Group-wise</span>
            </button>
          </div>
`;

// we need to replace the entire export buttons block
const startIdx = code.indexOf('<div className="flex gap-2">');
const endIdx = code.indexOf('</div>', code.indexOf('Export Purchases CSV')) + 6;

if (startIdx !== -1 && endIdx !== -1) {
  const oldButtons = code.substring(startIdx, endIdx);
  code = code.replace(oldButtons, newButtons);
}

fs.writeFileSync('src/components/ReportsModule.tsx', code);
