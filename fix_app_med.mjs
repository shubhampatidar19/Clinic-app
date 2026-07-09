import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

const updateMed = `
  const handleUpdateMedicine = (id: string, updatedData: Partial<Medicine>) => {
    setMedicines((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, ...updatedData, updatedAt: new Date().toISOString() };
          setPendingQueue((pq) => ({ ...pq, medicines: [...pq.medicines, updated] }));
          logAudit("UPDATE_MEDICINE", \`Updated medicine: \${updated.name}\`);
          return updated;
        }
        return m;
      })
    );
  };
`;

if (!app.includes('handleUpdateMedicine =')) {
  app = app.replace(
    '  const handleAddMedicine =',
    updateMed + '\n  const handleAddMedicine ='
  );
  
  app = app.replace(
    'onAddMedicine={handleAddMedicine}',
    'onAddMedicine={handleAddMedicine}\n              onUpdateMedicine={handleUpdateMedicine}'
  );
  
  fs.writeFileSync('src/App.tsx', app);
}
