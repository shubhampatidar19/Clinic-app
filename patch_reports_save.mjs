import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

const oldSaveLogic = `                // Restore removed items to inventory
                if (onUpdateMedicine) {
                  removedItems.forEach(rItem => {
                    const med = medicines.find(m => m.id === rItem.medicineId);
                    if (med) {
                      onUpdateMedicine(med.id, {
                        currentStock: med.currentStock + rItem.quantitySold
                      });
                    }
                  });
                }`;

const newSaveLogic = `                // Compare with original bill to update inventory dynamically
                const originalBill = bills.find(b => b.id === editingBill.id);
                if (originalBill && onUpdateMedicine) {
                  originalBill.items.forEach(origItem => {
                    const editItem = editingBill.items.find((i: any) => i.medicineId === origItem.medicineId);
                    const newQty = editItem ? editItem.quantitySold : 0;
                    const diff = origItem.quantitySold - newQty;
                    
                    if (diff !== 0) {
                      const med = medicines.find(m => m.id === origItem.medicineId);
                      if (med) {
                        onUpdateMedicine(med.id, {
                          currentStock: med.currentStock + diff
                        });
                      }
                    }
                  });
                }`;

code = code.replace(oldSaveLogic, newSaveLogic);
fs.writeFileSync('src/components/ReportsModule.tsx', code);
