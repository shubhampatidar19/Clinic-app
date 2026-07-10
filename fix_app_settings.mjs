import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

const settingsState = `  const [clinicSettings, setClinicSettings] = useState({ name: "Aman Medicals & Clinic", phone: "9876543210" });`;

app = app.replace(
  'const [bills, setBills] = useState<Bill[]>([]);',
  'const [bills, setBills] = useState<Bill[]>([]);\n' + settingsState
);

app = app.replace(
  /<h1 className="text-sm font-black tracking-tight uppercase">Aman Medicals & Clinic ERP<\/h1>/,
  '<h1 className="text-sm font-black tracking-tight uppercase">{clinicSettings.name} ERP</h1>'
);

app = app.replace(
  /<BillingSystem\s*bills=\{bills\}/,
  '          <BillingSystem\n              clinicSettings={clinicSettings}\n              bills={bills}'
);

app = app.replace(
  /<SettingsBackup\s*onRestoreBackup=\{handleRestoreDatabase\}/,
  '          <SettingsBackup\n              clinicSettings={clinicSettings}\n              onUpdateClinicSettings={setClinicSettings}\n              onRestoreBackup={handleRestoreDatabase}'
);

fs.writeFileSync('src/App.tsx', app);
