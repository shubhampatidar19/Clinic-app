import fs from 'fs';
let pum = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');

const pumState = `
  const [showEditPurchase, setShowEditPurchase] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<any>({});
`;

pum = pum.replace(
  '  const [activeTab, setActiveTab] = useState<"MANUAL" | "AI_OCR" | "BULK_EXCEL">("MANUAL");',
  '  const [activeTab, setActiveTab] = useState<"MANUAL" | "AI_OCR" | "BULK_EXCEL">("MANUAL");\n' + pumState
);

fs.writeFileSync('src/components/PurchaseModule.tsx', pum);

// Same for ReportsModule
let rm = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');
const rmState = `
  const [showEditBill, setShowEditBill] = useState(false);
  const [editingBill, setEditingBill] = useState<any>({});
`;
if (!rm.includes('showEditBill')) {
  rm = rm.replace(
    '  const [reportRange, setReportRange] = useState("TODAY");',
    '  const [reportRange, setReportRange] = useState("TODAY");\n' + rmState
  );
  fs.writeFileSync('src/components/ReportsModule.tsx', rm);
}
