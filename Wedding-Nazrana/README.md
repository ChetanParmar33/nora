# Nazrana

A jewel box from the couple: the guest lifts the lid, a ring rises out of the velvet and becomes the door into the wedding.
Content is in `src/wedding.ts`, colours and layout in `src/style.css`. Family details, functions, dress colours and photos are samples.
`npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run test:browser`.
The box, ring, bangles, lockets and satin are modelled in `tools/jewels.js`; `node tools/render.mjs [box|events|parts]` photographs them again into `public/art` (three.js is used only there, guests never download it).
