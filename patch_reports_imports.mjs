import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

code = code.replace(
  'import { Calendar, TrendingUp, AlertTriangle, FileSpreadsheet, Layers, ShoppingBag, Clock, ShieldAlert, BadgeInfo } from "lucide-react";',
  'import { Calendar, TrendingUp, AlertTriangle, FileSpreadsheet, Layers, ShoppingBag, Clock, ShieldAlert, BadgeInfo, Eye, Edit2, Download, X } from "lucide-react";'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
