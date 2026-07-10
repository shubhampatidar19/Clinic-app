import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  'const [clinicSettings, setClinicSettings] = useState({ name: "Aman Medicals & Clinic", phone: "9876543210" });',
  'const [clinicSettings, setClinicSettings] = useState({ name: "Aman Medicals & Clinic", phone: "9876543210", address: "12, Ring Road Commercial Complex, Indore (M.P)" });'
);

fs.writeFileSync('src/App.tsx', app);
