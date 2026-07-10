import fs from 'fs';
let sb = fs.readFileSync('src/components/SettingsBackup.tsx', 'utf-8');

sb = sb.replace(
  'interface SettingsBackupProps {',
  'interface SettingsBackupProps {\n  clinicSettings?: { name: string, phone: string };\n  onUpdateClinicSettings?: (settings: { name: string, phone: string }) => void;'
);

sb = sb.replace(
  'export default function SettingsBackup({',
  'export default function SettingsBackup({\n  clinicSettings,\n  onUpdateClinicSettings,'
);

const clinicSettingsUI = `
      {/* Clinic Settings Box */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-4">
        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
          <Settings className="w-4 h-4 text-amber-400" /> Clinic Profile
        </h4>
        <p className="text-slate-400 text-xs">
          Manage your clinic name and phone number printed on bills and invoices.
        </p>
        <div className="space-y-4">
          <div>
            <label className="block text-slate-400 font-semibold mb-1 text-[11px]">Clinic / Pharmacy Name</label>
            <input
              type="text"
              value={clinicSettings?.name || ""}
              onChange={(e) => onUpdateClinicSettings?.({ ...clinicSettings!, name: e.target.value })}
              className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 transition-colors text-xs"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-semibold mb-1 text-[11px]">Contact Phone Number</label>
            <input
              type="text"
              value={clinicSettings?.phone || ""}
              onChange={(e) => onUpdateClinicSettings?.({ ...clinicSettings!, phone: e.target.value })}
              className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 transition-colors text-xs"
            />
          </div>
        </div>
      </div>
`;

sb = sb.replace(
  '<div className="grid grid-cols-1 md:grid-cols-2 gap-6">',
  '<div className="grid grid-cols-1 md:grid-cols-2 gap-6">\n' + clinicSettingsUI
);

// We need to import Settings from lucide-react if not present
if (!sb.includes('Settings,')) {
  sb = sb.replace(
    'Upload, Cloud, Shield } from "lucide-react";',
    'Upload, Cloud, Shield, Settings } from "lucide-react";'
  );
}

fs.writeFileSync('src/components/SettingsBackup.tsx', sb);
