import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { OrderButton } from "@/components/hardware/HardwareCatalog";
import { HARDWARE_CATEGORIES, HARDWARE_PRODUCTS } from "@/data/hardware";

const BASE = "https://stellarpos.lovable.app";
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
    const description = `${p.name}${p.model ? ` (model ${p.model})` : ""} in Tanzania: full specifications, ${category.toLowerCase()} for your business. Order or ask for a quotation on WhatsApp.`.slice(0, 300);
    const image = p.image.startsWith("http") ? p.image : `${BASE}${p.image}`;
    return {
      meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "product" }, { property: "og:url", content: url }, { name: "twitter:card", content: "summary" }],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": [
        { "@type": "Product", name: p.name, description: p.description, sku: p.id, image: [image], url, category, itemCondition: "https://schema.org/NewCondition", ...(p.model ? { model: p.model, mpn: p.model } : {}), ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}), additionalProperty: Object.entries(p.specs).map(([name, value]) => ({ "@type": "PropertyValue", name, value })) },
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
  const category = HARDWARE_CATEGORIES.find((c) => c.id === p.category)?.name;
  const related = HARDWARE_PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return <><Navbar /><main className="bg-background">
    <div className="section-shell py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Link to="/">Home</Link><ArrowRight className="size-3" /><Link to="/pos-hardware" search={SHOP_SEARCH}>Shop</Link><ArrowRight className="size-3" /><span className="min-w-0 truncate">{p.name}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="min-w-0"><img src={p.image} alt={p.name} fetchPriority="high" className="aspect-square w-full rounded-lg border border-border bg-card object-contain p-6" />
          {p.gallery?.map((image, i) => <a key={image} href={image} target="_blank" rel="noopener noreferrer"><img src={image} alt={`${p.name} specification sheet ${i + 1}`} loading="lazy" className="mt-4 h-auto w-full rounded border border-border" /></a>)}</div>
        <div className="min-w-0">
          {category && <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{category}</p>}
          <h1 className="mt-2 text-3xl font-extrabold leading-tight">{p.name}</h1>
          {p.model && <p className="mt-2 text-sm font-semibold text-primary">Model: {p.model}{p.brand ? ` · Brand: ${p.brand}` : ""}</p>}
          <p className="mt-4 leading-7 text-muted-foreground">{p.description}</p>
          <div className="mt-6 max-w-sm"><OrderButton product={p} /><p className="mt-2 text-xs text-muted-foreground">Price on request — confirm availability with our sales team.</p></div>
          <h2 className="mt-8 text-lg font-bold">Specifications</h2>
          <dl className="mt-2 divide-y divide-border">{Object.entries(p.specs).map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3 text-sm"><dt className="font-semibold">{k}</dt><dd className="break-words text-muted-foreground">{v}</dd></div>)}</dl>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-4 text-xl font-bold">Related products</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <Link key={r.id} to="/pos-hardware/$slug" params={{ slug: r.slug }} className="rounded-lg border border-border bg-card p-4 hover:shadow-card"><img src={r.image} alt={r.name} loading="lazy" className="aspect-[4/3] w-full object-contain" /><p className="mt-3 text-sm font-semibold">{r.name}</p></Link>)}</div></section>}
      <Link to="/pos-hardware" search={SHOP_SEARCH} className="mt-10 inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="size-4" />Back to Shop</Link>
    </div>
  </main><Footer /></>;
}
