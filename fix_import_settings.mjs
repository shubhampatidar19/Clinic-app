import fs from 'fs';
let sb = fs.readFileSync('src/components/SettingsBackup.tsx', 'utf-8');

if (!sb.includes('Settings,')) {
  sb = sb.replace(
    'Save } from "lucide-react";',
    'Save, Settings } from "lucide-react";'
  );
}

fs.writeFileSync('src/components/SettingsBackup.tsx', sb);
