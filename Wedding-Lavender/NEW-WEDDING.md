# Build another cinematic wedding invitation

This guide preserves the interaction design of the Neha and Chetan project while giving the next couple their own illustrations, wording and place. For the existing wedding, use `CLAUDE.md` and edit that project in place. For a separate wedding, follow this guide in a fresh folder.

## 1. Take the brief

Start with the details already supplied. Ask one concise round of questions for important gaps. Treat missing facts as provisional in the working notes. Leave optional parent lines, photos, music and unconfirmed contacts out when appropriate.

| Confirm with the owner | Record for this invitation |
| --- | --- |
| Couple | Display order, short and full names, correct spellings in each language, pronouns, optional parents and family names |
| Tradition | Blessing, preferred language, ritual order, customs, dress and symbols that are appropriate for this family |
| Time | Local wedding date and time, UTC offset, IANA zone, baraat time, separate event schedule |
| Places | City, exact venue, entrance, address, verified directions link, destination landmarks |
| Art direction | Ritual or object that opens the invitation, location, flowers, motif, fabric, 3–5 colors and desired mood |
| Personal content | Couple’s note, two short bios, portraits, six candid pictures, family illustration or approved photo and alt text |
| Guest actions | Directions, optional calendar download if requested, and whether any response feature is explicitly wanted |
| Release | New site name, desired URL, audience, permission to share names, photos, dates and exact venue publicly |

**Starting default for a similar invitation** — a tactile ribbon, a blessing selected by the family, two different curtain movements, portrait and landscape heroes, gatefold, calendar, ceremony painting, botanical bridge, events, couple, gallery, venue, family welcome and a night procession. Leave out forms unless the new client requests one. Preserve a silent experience until an authorized audio file is supplied.

## 2. Start a separate project

The original project is a working implementation. Reuse the tested input handling, clock, grid, viewer and responsive layout. Choose which illustrations may be reused, then replace personal assets before sharing.

From the parent directory that contains `invitation/`, choose a new folder name and run this in a POSIX shell. The subshell exits if the destination already exists.

```sh
(
  set -eu
  next='new-wedding'
  mkdir "$next"
  cp -R invitation/src invitation/public invitation/test "$next/"
  cp invitation/index.html invitation/package.json invitation/package-lock.json \
     invitation/tsconfig.json invitation/.gitignore "$next/"
  cd "$next"
  npm ci
  npm run dev
)
```

The explicit file list keeps the original Git repository, hosting manifest, cache, previews and deployment settings out of the new site. If starting from the portable ZIP, keep these reference documents open outside the new working folder. Write a new project-specific `CLAUDE.md` with the new facts and release target once known.

If only the text guide is available, ask for the portable kit when exact source or art is needed. For a fresh implementation, create a Vite React TypeScript app using CSS modules, GSAP, ScrollTrigger, native scrolling, inline SVG masks and a bounded canvas. Use a single content module, local artwork and the section boundaries in this guide. The original lockfile records the working dependency versions.

### Personalize in a safe order

1. Edit `src/wedding.ts`. Update the two name pairs, family fields, blessing, portraits, bios, note, ceremony, local zone, baraat, city, venue, address, map, events and photos. Use the existing schema. Do not leave the original couple's personal note in the new invitation.
2. Review the hardcoded wording in `Type.tsx`, `Stationery.tsx`, `Story.tsx`, `Couple.tsx`, `Family.tsx`, `Clock.tsx` and `Finale.tsx`. The current app assumes a bride and groom, Hindi blessing, English dates, a wedding ceremony, a baraat and pheras. Adapt these together to the new brief.
3. Change `index.html`, the browser title in `main.tsx`, the theme color, asset preloads and the intro session key if the new invitation shares an origin and date with another one. Update the package name in both package files if desired.
4. Use a local ISO value such as `2028-11-24T18:30:00+05:30` for a ceremony in India. Set `zone` to `Asia/Kolkata` for that example. Set every other event day and time explicitly. Check the wall-clock time from another browser time zone.
5. Replace old portrait and gallery files, captions, alt text and sample labels. Delete obsolete personal files from the **new copy** of `public/`. Vite copies public files even when nothing references them. Keep only authorized artwork. Update the directions link and verify its destination.
6. Adapt `test/data.test.mjs` and `test/browser.mjs` to the new names, date, month layout, selected day, map, number of ceremonies and expected copy. Keep the assertions for year rollover, leap years, six rows, expiry, hidden form and interactions that still apply.
7. Search the new copy for prior content. Review each match before changing it, especially names embedded in common programming words.

```sh
grep -RInE 'Neha|Chetan|Siya|Dev Singh|2027-01|2027-02|Umaid Bhawan|Jodhpur|neha.webp|chetan.webp' src test index.html
find public -type f | sort
```

## 3. Art-direct the new invitation

Choose one detail from the couple’s story and carry it across the opening, stationery, events and finale. Keep a quiet center around type. Denser embroidery, flowers and architectural detail belong along the edges. Light from the upper left gives pearls, gold thread and painted stone consistent highlights.

**Example alternative** — for an Udaipur lakeside brief, begin with pearl-white silk, a peacock-blue bow and a kundan pendant. Reveal a sunlit lake and marble pavilions. Repeat white jasmine and gold thread on the card and calendar. End with a procession beside the water and reflected fireworks. Use the couple's real location, colors and rituals in the final design.

Current visual anchors

| Role | Reference values in this build |
| --- | --- |
| Silk and ornaments | Lavender `#C6ABE2`, pearl `#F9EFF6`, plum ribbon `#792559` |
| Type and paper | Ink `#42182F`, wine `#6B1135`, gold `#945B2E`, paper `#F1D1A5` |
| Sky and dusk | Blush `#F5C4BC` to jamun `#400B35` |
| Fonts | Cormorant Garamond display, Great Vibes for short flourishes, Crimson Text for reading, Noto Serif Devanagari for Hindi |
| Type scale | Aim for 44–62 px names on phones and 86–120 px on desktop, 36–72 px headings, 16–20 px paragraphs. Test actual font metrics and long names. |

Global tokens are in `src/global.css`. Individual CSS modules and SVG gradients also have scene-specific colors. Update all three layers when changing themes. Keep meaningful names, dates, venue details and blessings in live text.

### Study the supplied frames

Read the complete historical brief first for visual intent. Open each image as an image. The numeric timestamps are seconds. The phone reel establishes portrait composition. The desktop reel shows a fast scroll demo. Visitors control their own scroll speed. Exclude hands, device edges, cursors, social overlays and marketing captions. Keep these files out of `public/`.

| File prefix | All timestamps | What to inspect |
| --- | --- | --- |
| mobile | 0.15, 1.25, 1.85, 2.55 | Bow size, crossings releasing, six empty rings |
| mobile | 3.55, 4.35, 6.65 | Lower slit, gathered sides, blessing and petals |
| mobile | 8.45, 9.15, 11.50 | Rising embroidered edge, skyline, couple and typography |
| mobile | 13.95, 14.90, 15.52, 16.55 | Floral join, bow, hinged doors, paper reading order |
| mobile | 18.50, 20.65, 22.15 | Still hoop, month change, heart, clock and petals |
| desktop | 0.12, 0.85, 1.45 | Cloud spacing, arch halves and palace alignment |
| desktop | 2.85, 3.95, 5.52, 6.85 | Garland pose, floral border, mangoes and parrots |
| desktop | 8.50, 9.85, 10.70, 12.12 | Winding thread, event slips, wreaths and prints |
| desktop | 13.47 | Historical form. The current family welcome occupies this place. |
| desktop | 14.60, 15.75, 17.65 | Dusk, fireworks behind figures and rightward movement |

The portable kit has both silent reference reels. Use `previews/` to compare the implemented wedding. The original references are examples of motion and composition. Use original illustrations or media supplied with permission for the new site.

### Artwork production and replacement

Read `ARTWORK.md` for 19 generation prompts. Adapt attire, temple or venue, architecture, flora and symbols before generating new art. Render clean portrait and landscape plates separately. Aim for roughly 1440 × 2880 and 2560 × 1440 when available. The dimensions below are the actual optimized source sizes. Preserve aspect ratios and contact points or adjust the layout and masks.

All names in this table live under `public/art/` with the extension `.webp`. A plus sign separates independent files.

| Assets | Actual dimensions in pixels | Composition or technical constraint |
| --- | --- | --- |
| cover + wide | 887×1774, 1672×941 | Silk with embroidered peacocks and trim baked in. Leave the center blank. Runtime draws title, eyelets and laces. |
| bow + jewel | 520×377, 200×454 | Transparent cutouts with a common center line. The knot sits over the final V. |
| veil + ganesh | 1200×1200, 640×845 | Vertical satin folds and a separate respectful transparent figure. SVG draws the moving hem. |
| terrace | 887×1774 | One painted portrait. Keep upper sky empty and the couple’s feet visible. |
| clouds + arch + palace | 1672×941, 1672×941, 1774×887 | Sky, clear-center carved arch and palace with transparent sky. Opposing halves use the same arch image. |
| spray + roses + wreath | Each 627×627 | Corner cascade, foreground roses and transparent portrait frame. |
| hoop | 900×900 | Use the later standalone hoop prompt. Small flowers outside the grid leave space for six rows. |
| wedding | 1672×941 | Joined garland pose. Move scenery independently to preserve hands and faces. |
| bird + bough | 404×495, 1024×656 | Transparent crops. Mirror the pair for the other side and align feet to the branch. |
| rings + haldi + mayra + sangeet + fire + reception | 512×512 each except mayra at 512×490 | Six separate transparent ceremony objects in event order. |
| neha + chetan | Each 365×522 | Sample illustrated portraits, cropped inside individual wreaths. |
| chai + arches + hands + twirl + sunset + smile | Each 365×522 | Sample illustrated prints. Preserve important features in the crop and full viewer. |
| family | 1200×800 | Transparent group painting. Keep a 3:2 layout or change the image dimensions in `Family.tsx`. |
| flowers | 288×192 | One transparent 3×2 sheet with six 96 px square cells. Top row has individual petals, bottom row has blooms. Canvas indexes the cells directly. |
| dusk + baraat | 1774×887, 1983×793 | Plum skyline and a transparent procession facing right. Fireworks are drawn separately. |

Inspect new cutouts over both dark plum and light paper. Check for stray corners from sprite sheets, clipped jewellery, white halos, extra fingers, missing limbs and text accidentally painted into the image. Recheck at final display size after WebP encoding. If a layer changes size, update its CSS crop, source dimensions and preload link together.

## 4. Build the choreography

### Opening and two curtains

Use a full viewport and keep the lacing compact in landscape. On a 390×844 phone, place the emblem and title in the top third. Center the eyelet columns at approximately 36% and 64% of the width. Rows sit near 41%, 48% and 55% of height. Knot near 62%, jewel near 70%, instruction near 80%. Protect the lotus hem.

1. Draw both strands in short SVG segments with alternating stacking, contact shadow and crosswise satin gradients. Place six fixed rings on the cloth. Update geometry directly using `cloth.ts` so dragging avoids React renders.
2. Capture the primary pointer. Downward travel divided by 18% of the current height gives progress clamped to 0–1. Limit lateral movement to ±12 px. A deliberate drag under 30% rewinds in 420 ms. A tap or keyboard activation releases over 2.2 seconds. A committed drag completes the remaining fraction. Handle cancellation and repeated taps.
3. During the first third, the knot tightens and the first crossing clears. Then retract the next crossings, fading the type. In the last third, the narrow V slips down. Leave the empty eyelets visible until their panels move.
4. After the lace exits, start one GSAP master timeline. Times below are relative to that start.

| Seconds | What the guest sees |
| --- | --- |
| 0–2.0 | The seam opens from the bottom. Mirrored curved SVG masks, folds, eyelets and embroidery travel sideways. |
| 1.55–2.82 | The illuminated figure resolves into focus. The blessing appears between fine rules. |
| 2.82–4.82 | Pause for reading. Petals drift around the face. |
| 4.82–6.55 | Blessing fades. The second veil lifts vertically from its center with gold trim following the curve. |
| 6.1–7.5 | Hero lettering settles in order. Release the scroll lock and reveal replay and scroll controls. |

Skip must lead to the same unlocked state. Preserve a reduced-motion Open invitation action and fully readable static sections. In this project `main.tsx` owns the shared flower density and `Intro.tsx` animates it from 0.59 to 0.96, then 1 at the lift, settling at 0.54. A fixed non-interactive canvas continues through the full page. The 70/128 mobile/desktop particle limits are upper bounds. Reuse the shared shower and reserve extra bursts for the wedding moment and calendar heart.

### Scroll scenes

| Scene | Motion and acceptance criteria |
| --- | --- |
| Hero | Portrait uses the couple on a terrace. Landscape uses the centered name stack between rising scalloped arch halves. Scrub roughly 60vh with native scrolling. Keep type inside the opening. |
| Gatefold | At substantial visibility the little bow loosens in 350 ms. With 1200 px perspective, doors hinge from outside edges over about 1.1 seconds. Stagger the paper details. Tap finishes. Reverse scroll keeps it open. |
| Calendar | Keep hoop still. Pause on the previous month, dissolve it, reveal the target month by row and draw the heart over 650 ms. Burst petals after drawing. Test leap years, six rows, January and an expired ceremony. |
| Varmala | Use one complete pose for reliable anatomy, restrained push-in, moving foreground flowers and petals. The reference build has no independently articulated hands. |
| Botanical bridge | Grow the branches from their outer attachments and settle the parrots shortly afterwards. Preserve the opening between mangoes. |
| Events | Draw a winding gold SVG thread on scroll. Alternate text and illustration, beginning with text left. Keep the pair readable on mobile. Under 375 px, stack art above the slip. |
| Portraits and gallery | Wreaths move inward. Six overlapping prints settle with different angles. Recompose in two mobile columns. Verify modal close, keyboard arrows, swipe, Escape and focus return. |
| Venue and family | Draw the palace outline. Keep directions tappable. Reveal the family painting from the center and let the closing signature settle. Use words that fit both families. |
| Finale | Let honey parchment darken to plum. Use the shared countdown and date. Firework trails expand and fall behind the figures. Pan the painted procession left to right, linger on the groom and reset only after leaving the frame. |

Keep section timelines scoped. Clean up observers, triggers, timers and listeners. Pause drawing when offscreen or the tab is hidden. Cap canvas pixel ratio at 1.5. Preserve the visible story position after rotation. A failed image must leave navigation and details usable.

## 5. Acceptance and delivery

- Start at 390×844 and 1440×900. Then test 360×800, 430×932, 768×1024 and 1366×768. Inspect both intermediate frames and final states. Use a real phone and Safari when available and distinguish emulation from hardware.
- Use the development scene URLs in `CLAUDE.md`. Compare side by side with each applicable reference. Review title contrast, seam position, knot contact, readable blessing, attached trim, guest controls, stationary calendar grid, clear heads and grounded feet.
- Try a tiny drag, release below and above threshold, deliberate cancellation, tap, double tap, Enter, Space, Skip, replay and refresh. Check long names, multiline addresses, rotation during the event list, blocked images, reduced motion and the end of the countdown.
- Run `npm test`, `npm run test:browser` and `npm run build`. Smoke-test `npm run preview` with an empty browser session. Production should ignore the development preview parameters.
- For a new couple, publish to a fresh target only when requested. Check the final URL with the intended audience. Review public metadata and verify there is no leftover client name, URL, artwork or unapproved contact detail.
- Deliver the source, build instructions, current desktop and phone screenshots, an asset list, updated copy and a concise list of unconfirmed facts or differences from the brief.

## Copy into Claude for a new couple

```text
Build a separate wedding invitation for [COUPLE] in a new directory named [FOLDER].
Leave the original project, hosting identity and live URL unchanged.
Read the handoff, NEW-WEDDING.md, ARTWORK.md and Wedding-Master-Prompt.md.
Inspect all 32 reference images in numerical timestamp order and both silent reels if available.
Use the original for motion and composition. Art-direct this invitation around [PLACE, MOTIF, COLORS].
Use these confirmed details: [DATE, TIME, ZONE, VENUE, MAP, EVENTS, NAMES, BLESSING, COPY].
Use only approved photographs and music. Mark missing facts and keep optional unknowns out of the guest copy.
Preserve the ribbon, two distinct curtains, responsive hero, folding letter, true calendar,
continuous flower shower, family welcome and night procession unless the new brief changes them.
Keep forms off by default. Implement every section, run it, inspect and improve it at all six sizes,
update client-specific tests, run the production build and give me source, paths, screenshots and limitations.
Report progress and the final result in short Roman Hindi.
```
