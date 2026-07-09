import fs from 'fs';
let rm = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

const rmState = `
  const [showEditBill, setShowEditBill] = useState(false);
  const [editingBill, setEditingBill] = useState<any>({});
`;
if (!rm.includes('const [showEditBill')) {
  rm = rm.replace(
    '  const [reportRange, setReportRange] = useState<"TODAY" | "WEEK" | "MONTH" | "YEAR">("TODAY");',
    '  const [reportRange, setReportRange] = useState<"TODAY" | "WEEK" | "MONTH" | "YEAR">("TODAY");\n' + rmState
  );
  fs.writeFileSync('src/components/ReportsModule.tsx', rm);
}
