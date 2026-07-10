import fs from 'fs';
let types = fs.readFileSync('src/types.ts', 'utf-8');
types = types.replace(
`export enum MedicineCategory {
  TABLETS = "Tablets",
  CAPSULES = "Capsules",
  SYRUPS = "Syrups",
  INJECTIONS = "Injections",
  CREAMS = "Creams",
  OINTMENTS = "Ointments",
  DROPS = "Drops",
  SURGICAL = "Surgical",
  CONSUMABLES = "Consumables",
  AYURVEDIC = "Ayurvedic",
  VETERINARY = "Veterinary",
  OTHERS = "Others"
}`,
`export type MedicineCategory = string;`
);
fs.writeFileSync('src/types.ts', types);
