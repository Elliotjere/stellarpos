<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep hardware product records separate from storefront rendering and use the shared typed product/pricing helpers; a future admin-published data source must replace the catalog without rewriting the shop UI.
- Keep price fields nullable; display only owner-approved retail amounts and emit offers only for positive prices. Stock must come from approved records, never be inferred from a price; omit unknown availability. Why: truthful pricing and rich-result markup.
- Keep imported manufacturer and supplier specifications in separate typed data modules with source provenance and model-specific asset pointers, so storefront rendering stays independent of data ingestion.
- Exclude records marked imageIsIllustration from the assembled shop catalog so generated fallback photos never appear in storefront results or structured data.
- Keep distributor records without a matching original photo out of the assembled catalog; retain their specifications in the source module so a supplied photo can publish them later.
- Each shop product has its own page at /pos-hardware/<slug> (route file pos-hardware_.$slug.tsx, not nested); use complete Product/Offer JSON-LD for priced records and WebPage for quote-only records. Catalog uses CollectionPage with ItemList links; cards link to detail pages. Why: per-product SEO without incomplete rich-result markup.
- Keep Lovable CDN pointers in this checkout; scripts/export-images.py creates a separate portable public-image overlay for independent hosting. Why: preserve preview asset serving while letting external hosts serve real image files without Lovable paths.
