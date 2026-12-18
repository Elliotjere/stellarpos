import { SITE } from "@/lib/site";

export interface HardwareProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  description: string;
  specs: Record<string, string>;
  price: number | null;
  salePrice: number | null;
  stock: "available" | "out-of-stock" | "confirm";
  procurement?: "china-import";
  image: string;
  gallery?: string[];
  source?: string;
  imageIsIllustration: boolean;
  featured: boolean;
}

export function productPricing(product: Pick<HardwareProduct, "price" | "salePrice">) {
  const regular = product.price;
  if (regular === null || !Number.isFinite(regular) || regular <= 0) return { current: null, original: null, discount: 0 };
  const sale = product.salePrice;
  if (sale !== null && Number.isFinite(sale) && sale > 0 && sale < regular) {
    return { current: sale, original: regular, discount: Math.round((1 - sale / regular) * 100) };
  }
  return { current: regular, original: null, discount: 0 };
}

export const formatTZS = (price: number) => `TZS ${new Intl.NumberFormat("en-TZ").format(price)}`;

export const IMPORT_TERMS = {
  status: "Not in local stock · Import to order",
  payment: "50% advance after quotation approval · 50% on delivery",
  steps: [
    { title: "1. Request a quotation", description: "Contact us about this device. We check current pricing and availability with our China supplier, then send you a quotation and estimated delivery time." },
    { title: "2. Approve your quote", description: "After approving the quotation and delivery terms, pay a 50% advance to confirm your commitment to the order." },
    { title: "3. Receive your goods", description: "Pay the remaining 50% when the goods are delivered. Delivery timing is confirmed with your quotation, not guaranteed in advance." },
  ],
};

export function hardwareEnquiryLabel(product: HardwareProduct) {
  if (product.procurement === "china-import") return "Request import quotation";
  return productPricing(product).current === null ? "Request a quote on WhatsApp" : "Order on WhatsApp";
}

export function hardwareStockLabel(product: HardwareProduct) {
  if (product.procurement === "china-import") return IMPORT_TERMS.status;
  return product.stock === "available" ? "Available" : product.stock === "out-of-stock" ? "Out of stock" : "Confirm availability";
}

export function hardwareCatalogSchema(products: HardwareProduct[], description: string) {
  const url = `${SITE.domain}/pos-hardware`;
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": url, name: "POS Hardware in Tanzania", url, description, mainEntity: { "@id": `${url}#products` } },
    { "@type": "ItemList", "@id": `${url}#products`, name: "StellarPOS hardware catalog", numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${url}/${p.slug}` })) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.domain}/` },
      { "@type": "ListItem", position: 2, name: "POS Hardware", item: url },
    ] },
  ] };
}

export function hardwareDetailSchema(product: HardwareProduct, category: string) {
  const url = `${SITE.domain}/pos-hardware/${product.slug}`;
  const price = productPricing(product).current;
  // Quote-only pages stay indexable without incomplete Product rich-result markup.
  if (price === null) return { "@type": "WebPage", name: product.name, description: product.description, url };
  return {
    "@type": "Product", name: product.name, description: product.description, sku: product.id,
    image: [product.image.startsWith("http") ? product.image : `${SITE.domain}${product.image}`], url, category,
    itemCondition: "https://schema.org/NewCondition",
    ...(product.model ? { model: product.model, mpn: product.model } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    additionalProperty: Object.entries(product.specs).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    offers: { "@type": "Offer", url, price, priceCurrency: "TZS", seller: { "@type": "Organization", name: SITE.company },
      ...(product.stock === "confirm" ? {} : { availability: `https://schema.org/${product.stock === "available" ? "InStock" : "OutOfStock"}` }) },
  };
}

export function hardwareOrderUrl(product: HardwareProduct) {
  const request = product.procurement === "china-import"
    ? "Please check the latest China supplier price and share an import quotation and estimated delivery time. I understand this device is not in local stock, with 50% advance after quotation approval and 50% on delivery."
    : productPricing(product).current === null
      ? "Please send a current quotation and confirm the configuration, availability and delivery options."
      : "Please confirm the configuration, availability and delivery options.";
  const message = `Hello Stellar Technologies, I am interested in ${product.name}${product.model ? ` (Model: ${product.model})` : ""}. ${request} Product reference: ${product.id}.`;
  return `https://wa.me/${SITE.phoneRaw}?text=${encodeURIComponent(message)}`;
}

export function filterHardware(products: HardwareProduct[], query: string, category: string, sort: string) {
  const term = query.trim().toLowerCase();
  const result = products.filter((p) => (category === "all" || p.category === category) && `${p.name} ${p.brand} ${p.model} ${p.description}`.toLowerCase().includes(term));
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price-asc" || sort === "price-desc") result.sort((a, b) => {
    const ap = productPricing(a).current;
    const bp = productPricing(b).current;
    if (ap === null) return bp === null ? 0 : 1;
    if (bp === null) return -1;
    return sort === "price-asc" ? ap - bp : bp - ap;
  });
  return result;
}