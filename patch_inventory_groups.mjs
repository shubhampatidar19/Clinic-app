import fs from 'fs';
let code = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

// I will find a good place to put a button to open the groups manager, maybe next to "Add New Item"
const addButtonHtml = `<button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Item</span>
          </button>`;

const newAddButtonHtml = `<button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Item</span>
          </button>
          <button
            onClick={() => setShowGroupsManager(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-extrabold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4" />
            <span className="hidden sm:inline">Manage Groups</span>
          </button>`;

code = code.replace(addButtonHtml, newAddButtonHtml);

// Add state for showGroupsManager
code = code.replace(
  'const [showAddForm, setShowAddForm] = useState(false);',
  'const [showAddForm, setShowAddForm] = useState(false);\n  const [showGroupsManager, setShowGroupsManager] = useState(false);\n  const [newGroupName, setNewGroupName] = useState("");'
);

// Add the GroupsManager modal at the end before final </div>
const groupsManagerModal = `
      {showGroupsManager && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-xs">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-800 shadow-2xl">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2"><Layers className="w-5 h-5 text-indigo-400" /> Manage Medicine Groups</h4>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto mb-4 border border-slate-800 p-2 rounded-xl">
              {medicineGroups.map((group, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-800 p-2 rounded-lg">
                  <span className="text-slate-200 font-semibold">{group}</span>
                  <button
                    onClick={() => {
                      if (onUpdateMedicineGroups) {
                        onUpdateMedicineGroups(medicineGroups.filter((_, i) => i !== idx));
                      }
                    }}
                    className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {medicineGroups.length === 0 && (
                <div className="text-center text-slate-500 py-4">No groups added yet.</div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New Group Name..."
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="flex-1 p-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={() => {
                  if (newGroupName.trim() && onUpdateMedicineGroups && !medicineGroups.includes(newGroupName.trim())) {
                    onUpdateMedicineGroups([...medicineGroups, newGroupName.trim()]);
                    setNewGroupName("");
                  }
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition"
              >
                Add
              </button>
            </div>

            <div className="flex justify-end pt-4 mt-4 border-t border-slate-800">
              <button
                onClick={() => setShowGroupsManager(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace(
  '    </div>\n  );\n}',
  groupsManagerModal + '\n    </div>\n  );\n}'
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', code);
