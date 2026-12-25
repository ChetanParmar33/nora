# Gathbandhan

Two halves of an embroidered cloth. The guest pulls a needle, gold thread joins them into one flower, and the wedding opens inside it.
Content is in `src/wedding.ts`, colours and layout in `src/style.css`. Family details, functions, dress colours and photos are samples.
`npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run test:browser`.
The embroidery is sewn by `tools/stitch.js` and the satin and the needle are modelled in `tools/cloth.js`; `node tools/render.mjs stitch [names]` or `node tools/render.mjs cloth` makes them again into `public/art` (three.js is used only there, guests never download it).
