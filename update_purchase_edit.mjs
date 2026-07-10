import fs from 'fs';
let pm = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

const state = `
  const [editImportType, setEditImportType] = useState<"OCR" | "EXCEL" | null>(null);
  const [editImportIdx, setEditImportIdx] = useState<number>(-1);
  const [editImportData, setEditImportData] = useState<any>(null);
`;

pm = pm.replace(
  'const [mappedColumns, setMappedColumns] = useState<Record<string, string>>({',
  state + '\n  const [mappedColumns, setMappedColumns] = useState<Record<string, string>>({'
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pm);
