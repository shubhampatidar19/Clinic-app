const fs = require('fs');
let code = fs.readFileSync('src/components/PatientManagement.tsx', 'utf-8');

// Add props
code = code.replace(
  'onTriggerGenerateBill: (patient: Patient) => void;',
  'onTriggerGenerateBill: (patient: Patient) => void;\n  onUpdatePatient?: (id: string, updatedData: Partial<Patient>) => void;\n  onUpdateVisit?: (id: string, updatedData: Partial<VisitHistory>) => void;\n  onUpdateBill?: (id: string, updatedData: Partial<Bill>) => void;'
);

code = code.replace(
  '  onTriggerGenerateBill\n}: PatientManagementProps) {',
  '  onTriggerGenerateBill,\n  onUpdatePatient,\n  onUpdateVisit,\n  onUpdateBill\n}: PatientManagementProps) {'
);

// Add state
const stateToAdd = `
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Partial<Patient>>({});

  const [showEditVisit, setShowEditVisit] = useState(false);
  const [editingVisit, setEditingVisit] = useState<Partial<VisitHistory>>({});
`;

code = code.replace(
  '  const [paymentNote, setPaymentNote] = useState("Outstanding due repayment");',
  '  const [paymentNote, setPaymentNote] = useState("Outstanding due repayment");\n' + stateToAdd
);

// Add patient edit button
code = code.replace(
  '<User className="text-indigo-400 w-5 h-5 shrink-0" /> {selectedPatient.name}',
  '<User className="text-indigo-400 w-5 h-5 shrink-0" /> {selectedPatient.name}\n                  <button onClick={() => { setEditingPatient(selectedPatient); setShowEditPatient(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4" /></button>'
);

// Add visit edit button
code = code.replace(
  '<span className="text-[10px] text-slate-400 font-medium">Dr: <strong className="text-slate-200">{visit.doctorName}</strong></span>',
  '<span className="text-[10px] text-slate-400 font-medium">Dr: <strong className="text-slate-200">{visit.doctorName}</strong></span>\n                        <button onClick={() => { setEditingVisit(visit); setShowEditVisit(true); }} className="ml-2 text-slate-400 hover:text-indigo-400"><Edit3 className="w-4 h-4" /></button>'
);

// Add JSX modals at the end
const modals = `
      {showEditPatient && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Patient Profile</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdatePatient && editingPatient.id) {
                onUpdatePatient(editingPatient.id, editingPatient);
              }
              setShowEditPatient(false);
            }} className="space-y-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingPatient.name || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, name: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={editingPatient.mobile || ""}
                  onChange={(e) => setEditingPatient({ ...editingPatient, mobile: e.target.value })}
                  className="w-full p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditPatient(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditVisit && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-lg p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4">Edit Clinical Visit</h4>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (onUpdateVisit && editingVisit.id) {
                onUpdateVisit(editingVisit.id, editingVisit);
              }
              setShowEditVisit(false);
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Symptoms</label>
                  <textarea
                    value={editingVisit.symptoms || ""}
                    onChange={(e) => setEditingVisit({ ...editingVisit, symptoms: e.target.value })}
                    className="w-full h-20 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Diagnosis</label>
                  <textarea
                    value={editingVisit.diagnosis || ""}
                    onChange={(e) => setEditingVisit({ ...editingVisit, diagnosis: e.target.value })}
                    className="w-full h-20 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Prescription Details</label>
                <textarea
                  value={editingVisit.prescriptionText || ""}
                  onChange={(e) => setEditingVisit({ ...editingVisit, prescriptionText: e.target.value })}
                  className="w-full h-24 p-2 bg-slate-800 border border-slate-700 text-white font-mono rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">
                <button type="button" onClick={() => setShowEditVisit(false)} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
`;

code = code.replace(
  '    </div>\n  );\n}\n',
  modals + '\n    </div>\n  );\n}\n'
);

fs.writeFileSync('src/components/PatientManagement.tsx', code);
