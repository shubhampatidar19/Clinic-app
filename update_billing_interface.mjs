import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

bs = bs.replace(
  'interface BillingSystemProps {\\n  clinicSettings?: { name: string, phone: string };',
  'interface BillingSystemProps {\\n  clinicSettings?: { name: string, phone: string, address?: string };'
);

// We should also replace it globally if it failed
bs = bs.replace(
  'clinicSettings?: { name: string, phone: string }',
  'clinicSettings?: { name: string, phone: string, address?: string }'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
