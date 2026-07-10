import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const greetingsArray = `
const GREETINGS = [
  "Dear {name}, your medical bill No: {billNo} amounting to Rs. {amount} is generated. Wish you good health!",
  "Hello {name}, thank you for visiting {clinic}. Your bill No: {billNo} for Rs. {amount} is ready.",
  "Hi {name}, we hope you feel better soon! Your bill {billNo} for Rs. {amount} has been processed at {clinic}.",
  "Dear {name}, attached is the summary for bill {billNo} (Rs. {amount}). Thank you for trusting {clinic}.",
  "Greetings {name}! Your medicine purchase of Rs. {amount} is confirmed (Bill: {billNo}). Take care!",
  "Hello {name}. Your invoice {billNo} for Rs. {amount} has been recorded at {clinic}. Wishing you a speedy recovery.",
  "Dear {name}, your total bill amount is Rs. {amount} (Invoice {billNo}). Thank you for choosing {clinic}.",
  "Hi {name}! Your medicine bill {billNo} of Rs. {amount} is successfully generated. Have a healthy day ahead!",
  "Hello {name}, please find your bill details for Rs. {amount} (Bill: {billNo}). Thank you for visiting {clinic}.",
  "Dear {name}, this is a confirmation for your bill {billNo} of Rs. {amount}. Get well soon!"
];
`;

bs = bs.replace(
  'const [invoiceToPrint, setInvoiceToPrint] = useState<Bill | null>(null);',
  greetingsArray + '\n  const [invoiceToPrint, setInvoiceToPrint] = useState<Bill | null>(null);\n  const [selectedGreeting, setSelectedGreeting] = useState(0);'
);

const whatsappSection = `
              <div className="w-full mb-3">
                <label className="block text-slate-400 font-semibold mb-1 text-[10px] uppercase">Select WhatsApp Greeting</label>
                <select
                  value={selectedGreeting}
                  onChange={(e) => setSelectedGreeting(parseInt(e.target.value))}
                  className="w-full p-2 bg-slate-100 border border-slate-300 text-slate-800 rounded-lg focus:outline-none focus:border-emerald-500 text-[10px]"
                >
                  {GREETINGS.map((msg, idx) => (
                    <option key={idx} value={idx}>{msg.replace("{name}", "Patient").replace("{clinic}", clinicSettings.name).replace("{billNo}", invoiceToPrint.billNumber).replace("{amount}", invoiceToPrint.totalAmount.toString())}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={() => {
                    const printContents = document.getElementById("receipt-print-area")?.innerHTML;
                    if (printContents) {
                      const originalContents = document.body.innerHTML;
                      document.body.innerHTML = printContents;
                      window.print();
                      document.body.innerHTML = originalContents;
                      window.location.reload();
                    }
                  }}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Bill</span>
                </button>
                
                <button
                  onClick={() => {
                    const msg = GREETINGS[selectedGreeting]
                      .replace("{name}", invoiceToPrint.patientName)
                      .replace("{clinic}", clinicSettings.name)
                      .replace("{billNo}", invoiceToPrint.billNumber)
                      .replace("{amount}", invoiceToPrint.totalAmount.toString());
                    const link = \`https://wa.me/\${invoiceToPrint.patientMobile}?text=\${encodeURIComponent(msg)}\`;
                    window.open(link, "_blank");
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition shadow"
                >
                  <Share2 className="w-4 h-4" />
                  <span>WhatsApp PDF</span>
                </button>
              </div>
`;

bs = bs.replace(
  /<button\s*onClick=\{\(\) => \{\s*const printContents = document\.getElementById[\s\S]*?<\/button>\s*<\/div>/,
  whatsappSection.trim() + '\n            </div>'
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
