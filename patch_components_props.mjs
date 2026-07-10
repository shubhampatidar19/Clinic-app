import fs from 'fs';

const files = {
  'src/components/BillingSystem.tsx': 'interface BillingSystemProps {',
  'src/components/InventoryPharmacy.tsx': 'interface InventoryPharmacyProps {',
  'src/components/PurchaseModule.tsx': 'interface PurchaseModuleProps {',
  'src/components/SettingsBackup.tsx': 'interface SettingsBackupProps {'
};

for (const [file, search] of Object.entries(files)) {
  let code = fs.readFileSync(file, 'utf-8');
  if (!code.includes('medicineGroups?: string[];')) {
    code = code.replace(search, search + '\n  medicineGroups?: string[];\n  onUpdateMedicineGroups?: (groups: string[]) => void;');
  }
  
  if (file === 'src/components/InventoryPharmacy.tsx') {
    code = code.replace(
      'export default function InventoryPharmacy({',
      'export default function InventoryPharmacy({\n  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],\n  onUpdateMedicineGroups,'
    );
    code = code.replace(
      'Object.values(MedicineCategory)',
      'medicineGroups'
    );
    code = code.replace(
      'Object.values(MedicineCategory)',
      'medicineGroups'
    );
    code = code.replace(
      'Object.values(MedicineCategory)',
      'medicineGroups'
    );
    code = code.replace(
      /MedicineCategory/g,
      'string'
    );
  }

  if (file === 'src/components/BillingSystem.tsx') {
    code = code.replace(
      'export default function BillingSystem({',
      'export default function BillingSystem({\n  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],'
    );
    code = code.replace(
      /Object\.values\(MedicineCategory\)/g,
      'medicineGroups'
    );
    code = code.replace(
      /MedicineCategory/g,
      'string'
    );
  }

  if (file === 'src/components/PurchaseModule.tsx') {
    code = code.replace(
      'export default function PurchaseModule({',
      'export default function PurchaseModule({\n  medicineGroups = ["Tablets", "Capsules", "Syrups", "Injections", "Creams", "Ointments", "Drops", "Surgical", "Consumables", "Ayurvedic", "Veterinary", "Others"],'
    );
    code = code.replace(
      /Object\.values\(MedicineCategory\)/g,
      'medicineGroups'
    );
    code = code.replace(
      /MedicineCategory/g,
      'string'
    );
  }

  fs.writeFileSync(file, code);
}
