import type { HardwareProduct } from "@/lib/hardware";
import { HBA_PRODUCTS } from "@/data/hardware-hba";
import { SUPPLIED_TERMINALS } from "@/data/hardware-terminals";
import { SUPPLIER_PRODUCTS } from "@/data/hardware-suppliers";
import { ZKTECO_PRODUCTS } from "@/data/hardware-zkteco";

export const HARDWARE_CATEGORIES = [
  { id: "all", name: "All products" },
  { id: "terminals", name: "POS terminals & monitors" },
  { id: "scanners", name: "Barcode scanners" },
  { id: "receipt", name: "Receipt printers" },
  { id: "barcode", name: "Barcode & label printers" },
  { id: "drawers", name: "Cash drawers" },
  { id: "labels", name: "Labels & tags" },
  { id: "ribbons", name: "Resin ribbons" },
  { id: "displays", name: "Customer & kitchen displays" },
  { id: "readers", name: "Card & fingerprint readers" },
];

// Replace this catalog source with approved admin-published records later.
// Only original owner-supplied, manufacturer and supplier products belong here.
export const HARDWARE_PRODUCTS: HardwareProduct[] = [
  ...SUPPLIED_TERMINALS,
  ...HBA_PRODUCTS,
  ...SUPPLIER_PRODUCTS,
  ...ZKTECO_PRODUCTS,
].filter((product) => !product.imageIsIllustration && product.image.trim().length > 0);
