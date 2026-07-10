import re

with open('server.ts', 'r') as f:
    content = f.read()

# Replace the readDatabase and writeDatabase functions
target_db = r"""// Central Data Store File Path
const DATA_STORE_PATH = path.join\(process.cwd\(\), "central_data_store.json"\);

// Default Database Template
const DEFAULT_STORE = \{
.*?
  \]
\};

function readDatabase\(\) \{
.*?
\}

function writeDatabase\(data: any\) \{
  fs.writeFileSync\(DATA_STORE_PATH, JSON.stringify\(data, null, 2\), "utf-8"\);
\}"""
content = re.sub(target_db, "", content, flags=re.DOTALL)

# Insert the initialization of the provider
init_db = """// Default Database Template
import { getDatabaseProvider } from "./src/server/db";

const DEFAULT_STORE = {
  patients: [],
  visit_history: [],
  patient_credit_logs: [],
  medicines: [
    {
      id: "med-1",
      name: "Paracetamol 650mg",
      genericName: "Paracetamol",
      brand: "Dolo 650",
      company: "Micro Labs",
      batchNumber: "B12301",
      expiryDate: "2027-12-31",
      purchasePrice: 1.2,
      mrp: 2.0,
      sellingPrice: 1.8,
      currentStock: 450,
      minimumStock: 50,
      rackNumber: "A-12",
      category: "Tablets",
      boxToStrips: 10,
      stripToTablets: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    },
    {
      id: "med-2",
      name: "Amoxicillin 500mg",
      genericName: "Amoxicillin",
      brand: "Novamox 500",
      company: "Cipla",
      batchNumber: "AMX991",
      expiryDate: "2027-06-30",
      purchasePrice: 4.5,
      mrp: 7.5,
      sellingPrice: 6.8,
      currentStock: 120,
      minimumStock: 30,
      rackNumber: "B-03",
      category: "Capsules",
      boxToStrips: 10,
      stripToTablets: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    },
    {
      id: "med-3",
      name: "Cough Syrup 100ml",
      genericName: "Dextromethorphan",
      brand: "Benadryl DR",
      company: "Kenvue",
      batchNumber: "BEN882",
      expiryDate: "2026-11-30",
      purchasePrice: 45.0,
      mrp: 75.0,
      sellingPrice: 70.0,
      currentStock: 3,
      minimumStock: 10,
      rackNumber: "Fridge-2",
      category: "Syrups",
      boxToStrips: 1,
      stripToTablets: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    }
  ],
  bills: [],
  dealers: [],
  dealer_payments: [],
  purchases: [],
  audit_logs: [],
  devices: []
};

const dbProvider = getDatabaseProvider(DEFAULT_STORE);
"""

# Now find the place where it was
target_spot = r"""app.use\(express.json\(\{ limit: "10mb" \}\)\);"""
content = re.sub(target_spot, f"app.use(express.json({{ limit: '10mb' }}));\n{init_db}", content)

with open('server.ts', 'w') as f:
    f.write(content)
