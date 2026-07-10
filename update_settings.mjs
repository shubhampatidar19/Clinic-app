import fs from 'fs';
let sb = fs.readFileSync('src/components/SettingsBackup.tsx', 'utf-8');

sb = sb.replace(
  'interface SettingsBackupProps {\\n  clinicSettings?: { name: string, phone: string };\\n  onUpdateClinicSettings?: (settings: { name: string, phone: string }) => void;',
  'interface SettingsBackupProps {\\n  clinicSettings?: { name: string, phone: string, address?: string };\\n  onUpdateClinicSettings?: (settings: { name: string, phone: string, address?: string }) => void;'
);

const newAddressInput = `
          <div>
            <label className="block text-slate-400 font-semibold mb-1 text-[11px]">Clinic Address</label>
            <input
              type="text"
              value={clinicSettings?.address || ""}
              onChange={(e) => onUpdateClinicSettings?.({ ...clinicSettings!, address: e.target.value })}
              className="w-full p-2 bg-slate-800 border border-slate-700 text-white rounded focus:outline-none focus:border-indigo-500 transition-colors text-xs"
            />
          </div>
`;

sb = sb.replace(
  /<div>\s*<label className="block text-slate-400 font-semibold mb-1 text-\[11px\]">Contact Phone Number<\/label>[\s\S]*?<\/div>/,
  `$&
${newAddressInput}`
);

fs.writeFileSync('src/components/SettingsBackup.tsx', sb);
