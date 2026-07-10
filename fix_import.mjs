import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

if (!pm.includes('Edit3,')) {
  pm = pm.replace(
    'CheckCircle2, RefreshCw, Layers } from "lucide-react"',
    'CheckCircle2, RefreshCw, Layers, Edit3 } from "lucide-react"'
  );
}

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
