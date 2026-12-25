# Nora: handoff notes

Everything needed to continue this project from a fresh start. Written 2026-12-25. This repository is public, so no keys, tokens or private details belong here.

## What this is

Digital wedding invitations, each opening in its own way, and **Nora**, the shop that sells them. Mostly used on phones.

- Live: https://tnora.netlify.app (Netlify builds it from `main` on every push, about half a minute)
- Code: https://github.com/ChetanParmar33/nora
- Price: ₹499 for any design, paid once, unlimited corrections. Orders go through WhatsApp. There is no online payment, account or form.

## Designs, in shop order

| Shop name | Folder | Address | Opening | Art made with |
|---|---|---|---|---|
| Mithaas | `Wedding-Mithaas` | `/mithaas/` | Turn the flower on a lotus box of sweets | `tools/sweets.js` |
| Panchhi | `Wedding-Panchhi` | `/panchhi/` | Carry one lovebird to the other | `tools/birds.js` |
| Gathbandhan | `Wedding-Gathbandhan` | `/gathbandhan/` | Pull the needle, two halves of a cloth join | `tools/cloth.js`, `stitch.js` |
| Nazrana | `Wedding-Nazrana` | `/nazrana/` | Lift the lid of a jewel box | `tools/jewels.js` |
| Jheel | `Wedding-Jheel` | `/jheel/` | Light the diya | ready pictures |
| Resham | `Wedding-Silk` | `/silk/` | Pull the silk down | ready pictures |
| Lavender | `Wedding-Lavender` | `/lavender/` | Pull the jewel, the lacing comes undone | ready pictures |

Every demo uses the names Neha and Chetan for now.

## Where to change things

- **Shop:** `Wedding-Shop/src/shop.ts` has the brand, WhatsApp number, price, designs, questions and reviews. Page layouts are in `src/pages.ts`, looks in `src/style.css`.
- **An invitation:** `src/wedding.ts` in its folder has names, date, functions, venue and photos (the fields differ a little from design to design).
- **Demo names:** a link ending in `#names=Asha~Rohan` shows other names, `&skip` leaves out the opening. The shop's demo names are set at the end of `shop.ts` and at the top of `record.mjs` (Hindi names near its end).

## Run and build

Needs Node 24. Taking films also needs `ffmpeg` and Playwright's Chromium (`npx playwright install chromium`).

```sh
cd Wedding-Mithaas && npm install && npm run dev      # work on one design

# everything as one website, from the top folder
for d in Mithaas Panchhi Gathbandhan Nazrana Jheel Silk Lavender; do (cd Wedding-$d && npm install && npm run build) || break; done
cd Wedding-Shop && npm install && npm run site        # result: Wedding-Shop/site

# see it on this computer and on a phone on the same Wi-Fi: http://<computer's address>:4321
python3 -m http.server 4321 --directory site
```

Tests, in each folder after a build: `npm test`, then `node test/browser.mjs` (Mithaas: `opening`, `guest`, `smooth`, or a size like `390x844`; no argument runs all). Pictures of every screen land in `.qa/`: look at them, passing tests do not prove it looks right.

## Adding a design

1. Copy the newest folder (`Wedding-Mithaas`): project files, `src`, `test`, `tools/render.*`. Give it a new name in `package.json`.
2. Follow "Adding a design" in `Wedding-Shop/README.md` (shop entry, `site.mjs`, `record.mjs`, cloth, film).
3. Update the number of designs and the first design's name in `Wedding-Shop/test/browser.mjs`. If it goes first, also the film in the loader in `Wedding-Shop/src/main.ts`.
4. Add the folder to `.gitignore` (it is a whitelist), to the table and loop in `README.md`, and to the loop in `netlify.toml`.

After changing a design that is already in the shop, build it and run `node record.mjs <id>` in `Wedding-Shop` to film it again.

## How it should feel

- Phone first. Smooth scrolling matters most: move only `transform` and `opacity`, and rest endless animations when out of view (class `near`).
- Rich and professional, never basic, old fashioned or generated-looking. On the shop that means no pill buttons, bento boxes, gradients or name inputs.
- Petals and flowers from every side at the start, plenty of animation, and care for small things: loader, first load, transitions.
- Shop colours: white, purple and black. Many sections.
- Each design needs its own world, colours, fonts and opening. Ideas may come from elsewhere; art, names, text and code are our own.
- No RSVP or forms in the invitations. No invented reviews: that section stays hidden until `reviews` has real ones.
- Reduced motion, keyboard use and Hindi names must keep working.

## Good to know

- `Wedding-Shop/site`, `dist`, `.pages`, `.qa` and `node_modules` are generated and not in git.
- Each push uses Netlify credits. Collect changes into one push. For a change to notes only, put `[skip netlify]` in the commit message.
- Netlify's own badge can cover the bottom right corner on phones, where some designs have a button.
- three.js is used only by `tools/` to make the pictures. Guests never download it. `node tools/render.mjs <group>` makes them again.
- Phone sizes were tested in Chromium on a computer. Not tested yet: real phones, iPhone and Safari.

## Still open

- Sample content: family names, functions, venue, dress colours, the recipe in Mithaas, and all photos (illustrations).
- "Stays online with no end date" is promised in the shop. Decide whether to keep it.
- Refund and other terms, Instagram, own domain, real reviews.
- A new name for Resham, since another seller uses it. Suggestions: Reshmi Dor, Zardozi.
- Whether this repository should become private.
- Ideas for next designs: stained glass and candle light, kites in a saffron sky, Pichwai painting, vintage film, Kasavu gold for a South Indian wedding, Phulkari for a Punjabi wedding.
