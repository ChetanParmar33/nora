# Resham: silk wedding invitation

Third design for Neha and Chetan. An embroidered emerald silk covers the invitation; the guest pulls it away.

    npm ci
    npm run dev            # local preview
    npm run build          # static site in dist/, works from any folder
    npm test               # calendar, countdown, content, contrast
    npm run test:browser   # needs a build first; pictures go to .qa/

- **Names, date, venue, events, photos:** `src/wedding.ts`. Also change the title and description in `index.html`, and the expected text in `test/`.
- **Real photos:** put 7:10 pictures in `public/art/`, point `photos` and `portrait` at them, set `sampleArt: false`.
- `src/cloth.ts` silk physics, `src/scenes.ts` scroll motion and gold coins, `src/petals.ts` petals and fireworks, `src/music.ts` the santoor (generated, not a recording).

The paintings come from `Wedding-Reference-Kit/invitation/public/art`; the lavender ones were recolored to emerald and dawn blue, and the couple cut out of the terrace painting.

Before sharing: venue, schedule, bios, note and pictures are samples. WhatsApp previews need `og:image` as a full `https://` address.
