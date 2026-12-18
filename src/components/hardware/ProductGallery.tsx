import { useState } from "react";
import type { HardwareProduct } from "@/lib/hardware";

export function ProductGallery({ product }: { product: HardwareProduct }) {
  const images = [...new Set([product.image, ...(product.gallery ?? [])])];
  const [selected, setSelected] = useState(product.image);
  const current = images.includes(selected) ? selected : product.image;
  const label = (image: string, index: number) => image === product.image ? "Product photo" : image.includes("terminal-sheet") ? `Specification sheet ${index}` : `Additional image ${index}`;
  const currentIndex = images.indexOf(current);
  return <section aria-label="Product images" className="min-w-0">
    <img src={current} alt={`${product.name} — ${label(current, currentIndex)}`} width={800} height={800} fetchPriority="high" className="aspect-square w-full rounded-lg border border-border bg-card object-contain p-4 md:p-6" />
    {images.length > 1 && <div role="group" aria-label="Choose product image" className="mt-4 flex flex-wrap gap-3">
      {images.map((image, index) => <button key={image} type="button" aria-label={`Show ${label(image, index).toLowerCase()}`} aria-pressed={current === image} onClick={() => setSelected(image)} className={`size-20 shrink-0 overflow-hidden rounded-md border-2 bg-card p-1 focus-visible:outline-2 focus-visible:outline-ring ${current === image ? "border-primary" : "border-border"}`}>
        <img src={image} alt="" width={80} height={80} loading="lazy" className="size-full object-contain" />
      </button>)}
    </div>}
    <p className="mt-3 text-xs text-muted-foreground">{label(current, currentIndex)}{images.length > 1 ? " · Select a thumbnail to view it above." : ""}</p>
    <a href={current} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-primary underline">Open full-size image</a>
  </section>;
}