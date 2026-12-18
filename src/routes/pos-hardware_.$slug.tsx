import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { OrderButton } from "@/components/hardware/HardwareCatalog";
import { ProductGallery } from "@/components/hardware/ProductGallery";
import { HARDWARE_CATEGORIES, HARDWARE_PRODUCTS } from "@/data/hardware";
import { SITE } from "@/lib/site";
import { formatTZS, productPricing, hardwareDetailSchema, hardwareStockLabel, IMPORT_TERMS } from "@/lib/hardware";

const BASE = SITE.domain;
const SHOP_SEARCH = { q: "", category: "all", sort: "featured" };

export const Route = createFileRoute("/pos-hardware_/$slug")({
  loader: ({ params }) => {
    const product = HARDWARE_PRODUCTS.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.product;
    if (!p) return { meta: [{ title: "Product not found | StellarPOS" }, { name: "robots", content: "noindex" }] };
    const url = `${BASE}/pos-hardware/${params.slug}`;
    const category = HARDWARE_CATEGORIES.find((c) => c.id === p.category)?.name ?? "POS Hardware";
    const title = `${p.name} in Tanzania | Specs & Order | StellarPOS`;
    const description = `${p.name}${p.model ? ` (model ${p.model})` : ""} in Tanzania: ${category.toLowerCase()}, specifications and ${p.procurement === "china-import" ? "China import quotations. Not in local stock; 50% advance after quote approval, 50% on delivery." : "pricing enquiries. Contact StellarPOS in Mbezi Beach, Dar es Salaam."}`.slice(0, 300);
    return {
      meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "product" }, { property: "og:url", content: url }, { property: "og:image", content: p.image }, { name: "twitter:image", content: p.image }, { name: "twitter:card", content: "summary_large_image" }],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [
        hardwareDetailSchema(p, category),
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: BASE }, { "@type": "ListItem", position: 2, name: "Shop", item: `${BASE}/pos-hardware` }, { "@type": "ListItem", position: 3, name: p.name, item: url }] },
      ] }) }],
    };
  },
  component: ProductPage,
  notFoundComponent: () => <><Navbar /><main className="section-shell py-24 text-center"><h1 className="text-2xl font-bold">Product not found</h1><Link to="/pos-hardware" search={SHOP_SEARCH} className="mt-4 inline-block text-primary">Back to Shop</Link></main><Footer /></>,
  errorComponent: () => <><Navbar /><main className="section-shell py-24 text-center"><h1 className="text-2xl font-bold">Something went wrong</h1></main><Footer /></>,
});

function ProductPage() {
  const { product: p } = Route.useLoaderData();
  const price = productPricing(p).current;
  const category = HARDWARE_CATEGORIES.find((c) => c.id === p.category)?.name;
  const related = HARDWARE_PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return <><Navbar /><main className="bg-background">
    <div className="section-shell py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Link to="/">Home</Link><ArrowRight className="size-3" /><Link to="/pos-hardware" search={SHOP_SEARCH}>Shop</Link><ArrowRight className="size-3" /><span className="min-w-0 truncate">{p.name}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <ProductGallery key={p.id} product={p} />
        <div className="min-w-0">
          {category && <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</p>}
          <h1 className="mt-2 text-3xl font-extrabold leading-tight">{p.name}</h1>
          {p.model && <p className="mt-2 text-sm font-semibold text-primary">Model: {p.model}{p.brand ? ` · Brand: ${p.brand}` : ""}</p>}
          <p className="mt-4 leading-7 text-muted-foreground">{p.description}</p>
          <div className="mt-6 max-w-sm"><p className="mb-3 text-xl font-bold">{price === null ? "Price on request" : formatTZS(price)}</p><p className="mb-4 text-sm font-semibold text-primary">{hardwareStockLabel(p)}</p><OrderButton product={p} />{p.procurement !== "china-import" && <p className="mt-2 text-xs text-muted-foreground">Confirm availability and delivery with our sales team.</p>}</div>
          {p.procurement === "china-import" && <section aria-label="China import ordering terms" className="mt-6 rounded-lg border border-border bg-muted/40 p-5"><h2 className="text-lg font-bold">How to order this China import</h2><p className="mt-2 text-sm font-semibold text-primary">{IMPORT_TERMS.payment}</p><ol className="mt-4 space-y-4">{IMPORT_TERMS.steps.map((step) => <li key={step.title}><h3 className="text-sm font-bold">{step.title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{step.description}</p></li>)}</ol></section>}
          <h2 className="mt-8 text-lg font-bold">Specifications</h2>
          <dl className="mt-2 divide-y divide-border">{Object.entries(p.specs).map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3 text-sm"><dt className="font-semibold">{k}</dt><dd className="break-words text-muted-foreground">{v}</dd></div>)}</dl>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-4 text-xl font-bold">Related products</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <Link key={r.id} to="/pos-hardware/$slug" params={{ slug: r.slug }} className="rounded-lg border border-border bg-card p-4 hover:shadow-card"><img src={r.image} alt={r.name} loading="lazy" className="aspect-[4/3] w-full object-contain" /><p className="mt-3 text-sm font-semibold">{r.name}</p></Link>)}</div></section>}
      <Link to="/pos-hardware" search={SHOP_SEARCH} className="mt-10 inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="size-4" />Back to Shop</Link>
    </div>
  </main><Footer /></>;
}
