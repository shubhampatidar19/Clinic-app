import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

bs = bs.replace(
  'interface BillingSystemProps {',
  'interface BillingSystemProps {\n  clinicSettings?: { name: string, phone: string };'
);

bs = bs.replace(
  'export default function BillingSystem({',
  'export default function BillingSystem({\n  clinicSettings = { name: "Aman Medical Store & Clinic", phone: "9876543210" },'
);

bs = bs.replace(
  '<h3 className="text-base font-black text-black uppercase">Aman Medical Store & Clinic</h3>',
  '<h3 className="text-base font-black text-black uppercase">{clinicSettings.name}</h3>'
);

bs = bs.replace(
  '<p className="text-[10px] text-gray-500 mt-0.5">Ph: +91 9876543210 | GSTIN: 23AABCU9603R1ZM</p>',
  '<p className="text-[10px] text-gray-500 mt-0.5">Ph: +91 {clinicSettings.phone} | GSTIN: 23AABCU9603R1ZM</p>'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
