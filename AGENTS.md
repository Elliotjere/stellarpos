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
- Hardware prices and stock must come from approved product records; null prices render quotation requests and never produce fabricated structured-data offers.
