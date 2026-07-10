import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  'const [medicines, setMedicines] = useState<Medicine[]>([]);',
  `const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [medicineGroups, setMedicineGroups] = useState<string[]>([
    "Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"
  ]);`
);

app = app.replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
).replace(
  'MedicineCategory.CAPSULES',
  '"Capsules"'
).replace(
  'MedicineCategory.SYRUPS',
  '"Syrups"'
).replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
).replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
).replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
).replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
).replace(
  'MedicineCategory.TABLETS',
  '"Tablets"'
); // I will do a regex replacement for all instead

fs.writeFileSync('src/App.tsx', app);
