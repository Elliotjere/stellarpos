import terminal from "@/assets/hardware/pos-terminal.asset.json";
import receipt from "@/assets/hardware/receipt-printer.asset.json";
import printer from "@/assets/hardware/label-printer.asset.json";
import scanner from "@/assets/hardware/barcode-scanner.asset.json";
import drawer from "@/assets/hardware/cash-drawer.asset.json";
import labels from "@/assets/hardware/labels.asset.json";
import ribbons from "@/assets/hardware/ribbons.asset.json";
import display from "@/assets/hardware/display.asset.json";
import type { HardwareProduct } from "@/lib/hardware";
import { HBA_PRODUCTS } from "@/data/hardware-hba";
import { SUPPLIED_TERMINALS } from "@/data/hardware-terminals";
import { SUPPLIER_PRODUCTS } from "@/data/hardware-suppliers";

export const HARDWARE_CATEGORIES = [
  { id: "all", name: "All products" },
  { id: "terminals", name: "POS terminals & monitors" },
  { id: "scanners", name: "Barcode scanners" },
  { id: "receipt", name: "Receipt printers" },
  { id: "barcode", name: "Barcode & label printers" },
  { id: "drawers", name: "Cash drawers" },
  { id: "labels", name: "Labels & tags" },
  { id: "ribbons", name: "Resin ribbons" },
  { id: "displays", name: "Kitchen displays & mounts" },
];

// Replace this catalog source with approved admin-published records later.
// Prices, availability and exact models remain unconfirmed; never invent offers.
function product(id: string, name: string, category: string, image: string, description: string, specs: Record<string, string>, brand = ""): HardwareProduct {
  return { id, slug: id, name, category, image, description, specs, brand, model: "", price: null, salePrice: null, stock: "confirm", featured: false, imageIsIllustration: true };
}

export const HARDWARE_PRODUCTS: HardwareProduct[] = [
  ...SUPPLIED_TERMINALS,
  ...HBA_PRODUCTS,
  ...SUPPLIER_PRODUCTS,
  product("touch-pos-terminal", "Touchscreen POS Terminal", "terminals", terminal.url, "An all-in-one counter terminal for billing, inventory and daily retail operations. Ask our team to recommend a configuration for your shop.", { Application: "Retail, supermarket & pharmacy checkout", Configuration: "Processor, memory and operating system to be confirmed" }),
  product("pos-monitor", "POS Touch Monitor", "terminals", terminal.url, "A touch-enabled display for an existing POS computer. Confirm screen size, connections and mounting requirements before ordering.", { Application: "Counter display", Compatibility: "Confirm computer connections and touch drivers" }),
  product("barcode-scanner", "Handheld Barcode Scanner", "scanners", scanner.url, "Scan product labels at checkout or during stock-taking. Choose the scanning capability and connection that match your barcodes.", { Options: "Ask about 1D, 2D and QR scanning", Connection: "Confirm USB or wireless model" }),
  product("receipt-printer-80", "80mm Thermal Receipt Printer", "receipt", receipt.url, "Print checkout receipts for your shop or restaurant. Confirm connectivity, cutter and cash-drawer support for the selected model.", { "Paper width": "80mm", Compatibility: "Confirm POS software and connection" }),
  product("receipt-printer-58", "58mm Receipt Printer", "receipt", receipt.url, "A compact receipt printing option for smaller counters or mobile billing. Ask about available portable and desktop models.", { "Paper width": "58mm", Connection: "Confirm USB or Bluetooth options" }),
  product("godex-label-printer", "Godex Barcode Label Printer", "barcode", printer.url, "A barcode printing option for retail product labels and inventory tags. Request available Godex models and the appropriate ribbon and label combination.", { Brand: "Godex", Model: "Confirm available model and resolution" }, "Godex"),
  product("zebra-label-printer", "Zebra Barcode Label Printer", "barcode", printer.url, "Print inventory, shelf and product labels with a suitable Zebra printer. Confirm print method, label width and model availability.", { Brand: "Zebra", Model: "Confirm desktop or industrial model" }, "Zebra"),
  product("barcode-label-printer", "Desktop Barcode Printer", "barcode", printer.url, "A label printer for barcode stickers and pricing labels. Our team can help match label material, print width and connectivity to your needs.", { Application: "Product barcodes & stock labels", "Print method": "Confirm direct thermal or thermal transfer" }),
  product("cash-drawer", "POS Cash Drawer", "drawers", drawer.url, "Organise notes and coins at your checkout counter. Confirm drawer size, lock and receipt-printer connection before ordering.", { Application: "Retail checkout cash storage", Compatibility: "Confirm drawer port and trigger voltage" }),
  product("round-labels", "Round Labels", "labels", labels.url, "Round stickers for product marking and packaging. Select the diameter, material and roll quantity for your printer or labelling workflow.", { Shape: "Round", Options: "Diameter, adhesive and quantity to be confirmed" }),
  product("die-cut-labels", "Die-Cut Barcode Labels", "labels", labels.url, "Pre-cut labels for retail barcodes, prices and stock identification. Confirm dimensions and whether direct thermal or ribbon printing is required.", { Shape: "Die-cut rectangular", Options: "Label dimensions, material and roll quantity" }),
  product("rat-tail-tags", "Rat-Tail Jewellery Labels", "labels", labels.url, "Tags for rings, bracelets and other jewellery. Confirm tail length, printable area and material compatibility with your barcode printer.", { Application: "Jewellery identification & pricing", Options: "Size, material and ribbon compatibility" }),
  product("resin-ribbon", "Resin Printer Ribbon", "ribbons", ribbons.url, "Thermal transfer ribbon for compatible synthetic labels and durable barcode printing. Match ribbon width, core and winding to your printer.", { Type: "Resin thermal transfer", Compatibility: "Confirm printer, label material, width and core" }),
  product("wax-resin-ribbon", "Wax-Resin Printer Ribbon", "ribbons", ribbons.url, "A thermal transfer ribbon option for compatible product labels. Ask our team to match the ribbon to your Godex, Zebra or other printer.", { Type: "Wax-resin thermal transfer", Options: "Width, length, core and winding" }),
  product("kitchen-display", "Kitchen Order Display", "displays", display.url, "A kitchen screen for a compatible restaurant order system. Confirm software integration, mounting and installation requirements.", { Application: "Kitchen order workflow", Compatibility: "Confirm restaurant software integration" }),
  product("display-mount", "POS Display Mount & Handle", "displays", display.url, "Mounting hardware for counter or kitchen displays. Confirm mounting pattern, screen weight and the required bracket or handle.", { Application: "Counter & kitchen mounting", Compatibility: "Confirm mounting pattern and load rating" }),
];