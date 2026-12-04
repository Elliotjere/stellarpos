import { useState } from "react";
import { Search, ArrowUpRight, Package, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { HARDWARE_CATEGORIES } from "@/data/hardware";
import { filterHardware, formatTZS, hardwareOrderUrl, productPricing, type HardwareProduct } from "@/lib/hardware";

export interface CatalogFilters { q: string; category: string; sort: string }

function Price({ product }: { product: HardwareProduct }) {
  const price = productPricing(product);
  return <div className="min-h-12">
    <p className="text-lg font-bold">{price.current === null ? "Price on request" : formatTZS(price.current)}</p>
    {price.original !== null && <p className="text-xs text-muted-foreground"><span className="line-through">{formatTZS(price.original)}</span><span className="ml-2 font-semibold text-destructive">Save {price.discount}%</span></p>}
  </div>;
}

function OrderButton({ product }: { product: HardwareProduct }) {
  return <Button asChild className="w-full bg-success text-primary-foreground hover:bg-success/90" disabled={product.stock === "out-of-stock"}>
    {product.stock === "out-of-stock" ? <span>Out of stock</span> : <a href={hardwareOrderUrl(product)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Order on WhatsApp</a>}
  </Button>;
}

export function HardwareCatalog({ products, filters, onFilters }: { products: HardwareProduct[]; filters: CatalogFilters; onFilters: (filters: CatalogFilters) => void }) {
  const [selected, setSelected] = useState<HardwareProduct | null>(null);
  const visible = filterHardware(products, filters.q, filters.category, filters.sort);
  return <>
    <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="min-w-0">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold"><SlidersHorizontal className="size-4 text-primary" />Browse by category</h2>
        <nav aria-label="Product categories" className="flex gap-2 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible">
          {HARDWARE_CATEGORIES.map((c) => <Button key={c.id} variant={filters.category === c.id ? "secondary" : "ghost"} aria-pressed={filters.category === c.id} onClick={() => onFilters({ ...filters, category: c.id })} className="h-auto shrink-0 justify-between gap-3 px-3 py-3 text-left lg:whitespace-normal">
            <span>{c.name}</span><span className="text-xs text-muted-foreground">{c.id === "all" ? products.length : products.filter((p) => p.category === c.id).length}</span>
          </Button>)}
        </nav>
      </aside>
      <div className="min-w-0">
        <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="relative"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><input aria-label="Search products" placeholder="Search devices, brands or labels…" value={filters.q} onChange={(e) => onFilters({ ...filters, q: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-10 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />{filters.q && <Button variant="ghost" size="icon" className="absolute right-0 top-0" aria-label="Clear search" onClick={() => onFilters({ ...filters, q: "" })}><X /></Button>}</div>
          <select aria-label="Sort products" value={filters.sort} onChange={(e) => onFilters({ ...filters, sort: e.target.value })} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="featured">Recommended</option><option value="name">Name: A–Z</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
        </div>
        <p aria-live="polite" className="mb-4 text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "product" : "products"}</p>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product) => <article key={product.id} className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-card">
            <Button variant="ghost" className="relative h-auto w-full rounded-none p-0 hover:bg-muted" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}>
              <img src={product.image} alt={`${product.name} — illustrative product image`} loading="lazy" className="aspect-[4/3] w-full object-contain bg-background p-5" />
              {productPricing(product).discount > 0 && <span className="absolute left-3 top-3 rounded bg-destructive px-2 py-1 text-xs font-bold text-destructive-foreground">{productPricing(product).discount}% OFF</span>}
            </Button>
            <div className="flex flex-1 flex-col p-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{HARDWARE_CATEGORIES.find((c) => c.id === product.category)?.name}</p>
              <h3 className="min-h-12 text-base font-bold leading-6">{product.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{product.description}</p>
              <div className="mt-auto pt-5"><Price product={product} /><p className="mb-4 mt-1 text-xs text-muted-foreground">{product.stock === "available" ? "Available" : product.stock === "out-of-stock" ? "Out of stock" : "Confirm availability"}</p><OrderButton product={product} /><Button variant="ghost" className="mt-2 w-full" onClick={() => setSelected(product)}>Product details<ArrowUpRight /></Button></div>
            </div>
          </article>)}
        </div>
        {visible.length === 0 && <div className="py-20 text-center"><Package className="mx-auto mb-4 size-9 text-muted-foreground" /><h3 className="text-xl font-bold">No matching products</h3><Button variant="outline" className="mt-5" onClick={() => onFilters({ q: "", category: "all", sort: "featured" })}>Reset filters</Button></div>}
        <p className="mt-6 text-xs text-muted-foreground">Images are illustrative. Confirm the exact model, price and availability with our sales team.</p>
      </div>
    </div>
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
      {selected && <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg">
        <div className="grid gap-6 md:grid-cols-2">
          <div><img src={selected.image} alt={selected.name} className="aspect-square w-full object-contain p-4" />{selected.imageIsIllustration && <p className="text-center text-xs text-muted-foreground">Illustrative product image</p>}</div>
          <div className="min-w-0 pt-4"><DialogTitle className="text-2xl leading-8 tracking-normal">{selected.name}</DialogTitle><DialogDescription className="mt-4 leading-6">{selected.description}</DialogDescription><dl className="my-5 divide-y divide-border">{Object.entries(selected.specs).map(([key, value]) => <div key={key} className="py-3 text-sm"><dt className="font-semibold">{key}</dt><dd className="mt-1 text-muted-foreground">{value}</dd></div>)}</dl><Price product={selected} /><div className="mt-4"><OrderButton product={selected} /></div></div>
        </div>
      </DialogContent>}
    </Dialog>
  </>;
}