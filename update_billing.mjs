import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

bs = bs.replace(
  'interface BillingSystemProps {\\n  clinicSettings?: { name: string, phone: string };',
  'interface BillingSystemProps {\\n  clinicSettings?: { name: string, phone: string, address?: string };'
);

bs = bs.replace(
  'clinicSettings = { name: "Aman Medical Store & Clinic", phone: "9876543210" },',
  'clinicSettings = { name: "Aman Medical Store & Clinic", phone: "9876543210", address: "12, Ring Road Commercial Complex, Indore (M.P)" },'
);

bs = bs.replace(
  '<p className="text-[10px] text-slate-500">12, Ring Road Commercial Complex, Indore (M.P)</p>',
  '<p className="text-[10px] text-slate-500">{clinicSettings.address || "12, Ring Road Commercial Complex, Indore (M.P)"}</p>'
);

// default tax to 0
bs = bs.replace(
  'const [taxPercent, setTaxPercent] = useState("12"); // 12% IGST default on medicals',
  'const [taxPercent, setTaxPercent] = useState("0"); // Taxes already included in MRP'
);

// replace igst label
bs = bs.replace(
  '<span className="text-slate-400">IGST Tax (%):</span>',
  '<span className="text-slate-400">GST Tax (%):</span>'
);

bs = bs.replace(
  'placeholder="12%"',
  'placeholder="0%"'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
