import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

if (!code.includes('medicineGroups?: string[];')) {
  code = code.replace(
    'interface ReportsModuleProps {',
    'interface ReportsModuleProps {\n  medicineGroups?: string[];'
  );
  code = code.replace(
    'export default function ReportsModule({',
    'export default function ReportsModule({\n  medicineGroups = [],'
  );
  fs.writeFileSync('src/components/ReportsModule.tsx', code);
}
