import { describe, expect, test } from "bun:test";
import { filterHardware, hardwareOrderUrl, productPricing, hardwareCatalogSchema, hardwareDetailSchema } from "../lib/hardware";
import { HARDWARE_PRODUCTS } from "../data/hardware";
import { ZKTECO_PRODUCTS } from "../data/hardware-zkteco";

const product = { id: "scanner-001", slug: "scanner", name: "Barcode Scanner", category: "scanners", brand: "", model: "", description: "A scanner", specs: {}, price: 200000, salePrice: 150000, stock: "available", image: "", imageIsIllustration: false, featured: false };

describe("hardware catalog rules", () => {
  test("the shop contains 83 original-photo products, without AI-generated placeholders", () => {
    expect(HARDWARE_PRODUCTS).toHaveLength(83);
    expect(HARDWARE_PRODUCTS.filter((item) => item.imageIsIllustration)).toHaveLength(0);
    expect(HARDWARE_PRODUCTS.some((item) => item.id === "touch-pos-terminal")).toBe(false);
    expect(HARDWARE_PRODUCTS.some((item) => item.id === "kitchen-display")).toBe(false);
  });
  test("all 13 ZKTeco distributor models have original photos and are published", () => {
    expect(ZKTECO_PRODUCTS).toHaveLength(13);
    expect(HARDWARE_PRODUCTS.filter((p) => p.brand === "ZKTeco")).toHaveLength(13);
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZKC0405S")?.specs["Voltage"]).toBe("24 V");
    expect(HARDWARE_PRODUCTS.some((p) => p.model === "ZKC0405S")).toBe(true);
    expect(HARDWARE_PRODUCTS.every((p) => p.image.trim().length > 0)).toBe(true);
  });
  test("ZKTeco configurations and image-to-model matches follow the distributor workbook", () => {
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZK1550")?.specs["Storage"]).toBe("500 GB HDD");
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZKBio330")?.specs["Storage"]).toBe("128 GB SSD");
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZKBio330")?.image).toContain("zkteco-zkbio330.jpeg");
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZKP8012")?.specs["Interface"]).toBe("USB + LAN");
    expect(ZKTECO_PRODUCTS.find((p) => p.model === "ZK9500")?.category).toBe("readers");
    for (const p of ZKTECO_PRODUCTS) {
      expect(p.stock).toBe("confirm");
      expect(p.source).toContain("ZKTeco POS sheet, row");
      expect(p.description).not.toContain("#VALUE!");
      expect(p.description).not.toContain("LIMITED OFFER");
    }
  });
  test("all imported products exclude supplier selling prices", () => {
    expect(HARDWARE_PRODUCTS.length).toBeGreaterThan(0);
    for (const item of HARDWARE_PRODUCTS.filter((p) => p.brand !== "ZKTeco")) {
      expect(item.price).toBeNull();
      expect(item.salePrice).toBeNull();
    }
  });
  test("the uploaded TP156 Core i3 and Core i5 variants stay distinct", () => {
    expect(HARDWARE_PRODUCTS.find((p) => p.id === "tp156-i3")?.specs["CPU"]).toBe("Intel Core i3, 4th generation");
    expect(HARDWARE_PRODUCTS.find((p) => p.id === "tp156-i5")?.specs["CPU"]).toBe("Intel Core i5, 4th generation");
  });
  test("HBA Android A2 specifications are taken from the supplied workbook", () => {
    expect(HARDWARE_PRODUCTS.find((p) => p.model === "HBA-A2")?.specs["Storage"]).toBe("32GB eMMC");
  });
  test("discounts show the reduced price and original price", () => {
    expect(productPricing(product)).toEqual({ current: 150000, original: 200000, discount: 25 });
  });
  test("unconfirmed prices never become zero-price offers", () => {
    expect(productPricing({ price: null, salePrice: 150000 })).toEqual({ current: null, original: null, discount: 0 });
  });
  test("a sale must be lower than the regular price", () => {
    expect(productPricing({ price: 200000, salePrice: 250000 })).toEqual({ current: 200000, original: null, discount: 0 });
  });
  test("one-click ordering excludes prices and uses the StellarPOS WhatsApp number", () => {
    const url = new URL(hardwareOrderUrl(product));
    expect(url.origin + url.pathname).toBe("https://wa.me/255723451650");
    expect(url.searchParams.get("text")).toContain("Barcode Scanner");
    expect(url.searchParams.get("text")).not.toContain("150,000");
    expect(url.searchParams.get("text")).not.toContain("TZS");
  });
  test("category and keyword filtering both apply", () => {
    expect(filterHardware([product], "scanner", "scanners", "name")).toHaveLength(1);
    expect(filterHardware([product], "scanner", "labels", "name")).toHaveLength(0);
  });
});
const retailPrices = { ZK1550: 1200000, ZKC0405S: 275000, ZKBio330: 1650000, ZKC0408E: 275000, ZKC0408: 275000, "ZK-VFD01": 350000, ZKP5803: 250000, ZKP8012: 450000, ZKB201S: 150000, ZKB202S: 275000, ZKB109: 375000, "ZK-MSR": 175000, ZK9500: 252000 };
for (const [model, price] of Object.entries(retailPrices)) {
  test(`${model} uses the owner-supplied retail price without tax additions`, () => {
    const p = ZKTECO_PRODUCTS.find((p) => p.model === model);
    expect(p.price).toBe(price);
    const schema = hardwareDetailSchema(p, p.category);
    expect(schema.offers.price).toBe(price);
    expect(schema.offers.priceCurrency).toBe("TZS");
    expect(schema.offers).not.toHaveProperty("availability");
    expect(schema.url).toBe(`https://possystemtanzania.com/pos-hardware/${p.slug}`);
  });
}
test("catalog schema lists all product links rather than incomplete Product entities", () => {
  const schema = hardwareCatalogSchema(HARDWARE_PRODUCTS, "Catalog");
  expect(schema["@graph"][0]["@type"]).toBe("CollectionPage");
  const list = schema["@graph"][1];
  expect(list.numberOfItems).toBe(83);
  expect(list.itemListElement).toHaveLength(83);
  for (const [i, p] of HARDWARE_PRODUCTS.entries()) {
    expect(list.itemListElement[i]).toEqual({ "@type": "ListItem", position: i + 1, name: p.name, url: `https://possystemtanzania.com/pos-hardware/${p.slug}` });
  }
  expect(JSON.stringify(schema)).not.toContain('"@type":"Product"');
});
test("unpriced pages remain indexable WebPages without fake offers or reviews", () => {
  const schema = hardwareDetailSchema({ ...product, price: null }, "Scanners");
  expect(schema["@type"]).toBe("WebPage");
  expect(schema).not.toHaveProperty("offers");
  expect(schema).not.toHaveProperty("aggregateRating");
});
test("offer availability reflects only confirmed stock", () => {
  expect(hardwareDetailSchema(product, "Scanners").offers.availability).toBe("https://schema.org/InStock");
  expect(hardwareDetailSchema({ ...product, stock: "out-of-stock" }, "Scanners").offers.availability).toBe("https://schema.org/OutOfStock");
});
test("every hardware product has a canonical-domain sitemap entry", async () => {
  const sitemap = await Bun.file("public/sitemap.xml").text();
  for (const p of HARDWARE_PRODUCTS) expect(sitemap).toContain(`<loc>https://possystemtanzania.com/pos-hardware/${p.slug}</loc>`);
});
