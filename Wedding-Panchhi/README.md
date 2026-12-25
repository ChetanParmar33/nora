# Panchhi

Two lovebirds on two branches. The guest carries him to her, they touch beaks, the tree blooms, and they fly off to the swing in the first scene.
Content is in `src/wedding.ts`, colours and layout in `src/style.css`. Family details, functions, dress colours and photos are samples.
`npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run test:browser`.
The birds, branches, bird houses, nest and feathers are modelled in `tools/birds.js`; `node tools/render.mjs birds|tree|things` photographs them into `public/art` and `python3 tools/wall.py` paints the walls from them (three.js is used only there, guests never download it).
