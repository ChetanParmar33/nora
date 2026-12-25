# Mithaas

A sweet box shaped like a lotus. The guest turns the flower on top, sixteen petals fold open, and the laddoo in the middle bursts to show the sweet shop behind it.
Content is in `src/wedding.ts`, colours and layout in `src/style.css`. Family details, functions, sweets, dress colours, the recipe and photos are samples.
`npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run test:browser`.
The sweets, box, scale, pot, lids and cart are modelled in `tools/sweets.js`; `node tools/render.mjs sweets|box|shop` photographs them into `public/art` (three.js is used only there, guests never download it).
