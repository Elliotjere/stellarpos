import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Headphones, ShoppingBag } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { HardwareCatalog } from "@/components/hardware/HardwareCatalog";
import { HARDWARE_CATEGORIES, HARDWARE_PRODUCTS } from "@/data/hardware";
import { SITE } from "@/lib/site";

const TITLE = "POS Hardware in Tanzania | Terminals, Printers & Scanners | StellarPOS";
const DESCRIPTION = "Browse POS terminals, cash drawers, barcode scanners, Godex and Zebra label printers, receipt printers, jewellery labels and resin ribbons in Tanzania. Order on WhatsApp.";
const URL = "https://stellarpos.lovable.app/pos-hardware";

export const Route = createFileRoute("/pos-hardware")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
    category: typeof search["category"] === "string" && HARDWARE_CATEGORIES.some((c) => c.id === search["category"]) ? search["category"] : "all",
    sort: typeof search["sort"] === "string" && ["featured", "name"].includes(search["sort"]) ? search["sort"] : "featured",
  }),
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }, { property: "og:title", content: TITLE }, { property: "og:description", content: DESCRIPTION }, { property: "og:type", content: "website" }, { property: "og:url", content: URL }, { name: "twitter:card", content: "summary" }],
    links: [{ rel: "canonical", href: URL }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [
      { "@type": "CollectionPage", name: "POS Hardware in Tanzania", url: URL, description: DESCRIPTION },
      { "@type": "ItemList", name: "StellarPOS hardware catalog", numberOfItems: HARDWARE_PRODUCTS.length, itemListElement: HARDWARE_PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Product", name: p.name, description: p.description, sku: p.id, ...(p.model ? { model: p.model } : {}), ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}), additionalProperty: Object.entries(p.specs).map(([name, value]) => ({ "@type": "PropertyValue", name, value })) } })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://stellarpos.lovable.app" }, { "@type": "ListItem", position: 2, name: "POS Hardware", item: URL }] },
    ] }) }],
  }),
  component: HardwarePage,
});

function HardwarePage() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  return <><Navbar /><main className="bg-background">
    <section className="border-b border-border bg-secondary">
      <div className="section-shell py-9 md:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"><Link to="/">Home</Link><ArrowRight className="size-3" /><span>Shop</span></nav>
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground"><ShoppingBag className="size-4 text-primary" />StellarPOS Shop</p>
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-normal md:text-4xl">POS Hardware in Tanzania</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Equip your counter, stockroom and kitchen. Explore POS terminals, printers, scanners and the supplies that keep your business moving.</p>
        <p className="mt-5 flex items-center gap-2 text-sm"><Headphones className="size-4 text-primary" />Local advice from {SITE.company}</p>
      </div>
    </section>
    <section className="section-shell py-8 md:py-12" aria-label="Hardware products"><HardwareCatalog products={HARDWARE_PRODUCTS} filters={filters} onFilters={(next) => { void navigate({ to: ".", search: next, replace: true, resetScroll: false }); }} /></section>
  </main><Footer /></>;
}