# Nora, the shop

Main website that sells the invitation designs. Demos: `mithaas/`, `panchhi/`, `gathbandhan/`, `nazrana/`, `silk/` (Resham), `lavender/`, `jheel/`.

- Brand, WhatsApp number, price, designs, questions, reviews: `src/shop.ts`. The review section appears only when `reviews` has real ones.
- Page layouts: `src/pages.ts`. `pages.mjs` writes them to `.pages/` (generated, do not edit).
- `npm run site` builds the shop and joins it with the built designs from `../Wedding-*` in `site/`. Upload that folder.
- `npm run film` films the designs and takes their screens again after a change (needs ffmpeg). `SHOTS=1 node record.mjs jheel` takes only the screens.
- `npm test`, `npm run test:browser`.

## Adding a design

1. Add an entry to `designs` in `src/shop.ts`. Its card, page, filters, menu and footer links follow from it.
2. Add its folder to `site.mjs`, and its opening and screens to `record.mjs`.
3. Its site must read `#names=A~B` as the end of `Wedding-Jheel/src/wedding.ts` does (the demos use a sample couple).
4. Give it a cloth in `src/style.css`: `.cloth.<id>`, the fabric its phone lies on.
5. In `src/pages.ts`, add it to the named list `const [panchhi,gathbandhan,nazrana,...]=designs` (same order as `src/shop.ts`) if its screens should appear in `rail` or `parts`.
6. `node record.mjs <id>`, `npm run site`, `npm test`.
