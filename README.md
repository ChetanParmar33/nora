# nora

Digital wedding invitations, and the shop that sells them.

| Folder | What it is |
|---|---|
| `Wedding-Shop` | The main website (Nora) |
| `Wedding-Mithaas` | A lotus box of sweets opens on a sweet shop |
| `Wedding-Panchhi` | Two lovebirds meet and the tree blooms |
| `Wedding-Gathbandhan` | A needle joins two halves of an embroidered cloth |
| `Wedding-Nazrana` | A jewel box with the wedding inside the ring |
| `Wedding-Jheel` | A palace by the lake at night |
| `Wedding-Silk` | Resham, green silk and gold thread |
| `Wedding-Lavender` | A lace veil and a garden of swings |

To continue the work, start with [HANDOFF.md](HANDOFF.md).

## Run

Each folder is its own project: `npm install`, then `npm run dev`.

To build everything into one website, keep the folders side by side:

```sh
for d in Wedding-Mithaas Wedding-Panchhi Wedding-Gathbandhan Wedding-Nazrana Wedding-Jheel Wedding-Silk Wedding-Lavender; do (cd $d && npm install && npm run build); done
cd Wedding-Shop && npm install && npm run site
```

The finished website is in `Wedding-Shop/site`. Upload that folder.
