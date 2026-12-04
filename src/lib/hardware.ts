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
  image: string;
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

export function hardwareOrderUrl(product: HardwareProduct) {
  const { current } = productPricing(product);
  const message = `Hello Stellar Technologies, I would like to order ${product.name}${product.model ? ` (Model: ${product.model})` : ""}${current === null ? ". Please share the price" : ` listed at ${formatTZS(current)}`}. Please confirm availability and delivery options. Product reference: ${product.id}.`;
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