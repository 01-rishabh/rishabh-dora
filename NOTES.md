# Rishabh Dora portfolio: concept prototype (light edition)

## Layout and deploy

- `public/` is the whole website (index.html, main.js, styles.css, media/). Only this folder is deployed.
- `serve.mjs` (local test server, serves public/), this file and `.cert/` (local HTTPS key, git-ignored) stay outside it and are never published.
- Hosting: Cloudflare Pages connected to github.com/01-rishabh/rishabh-dora. Build settings: framework preset None, build command empty, build output directory `public`. Every push to main redeploys.
- After the first deploy, change og:image in public/index.html to the full https address of media/brand/share-image.png on the live site.

A working browser prototype. Run it from `D:\MyProjects` with the `rd-portfolio-concept` launch entry, or `node rd-portfolio-concept/serve.mjs`, then open http://localhost:5210.

The previous dark edition (dust field, Studio bento, interests ring) is kept as a full copy in `D:\MyProjects\rd-portfolio-concept-dark`.

## Trying it on a phone

The server also listens on the network: open `http://<this PC's Wi-Fi IP>:5210` on a phone on the same Wi-Fi (the server prints the exact address when it starts). HTTPS on port 5211 uses a self-signed certificate in `.cert/` (git-ignored, never served).

## Direction

- Reference: the layout and interaction style of blunar.cz (light grid paper, a capsule portrait with words behind it, a console of dials, a mat of objects you can drag, a capsule contact button). Only the design language is borrowed: no photos, wording, client names or graphics from that site are used.
- Audience: founders and teams looking for someone to design and build their product.
- Role: Rishabh is a solutions engineer. The page copy names no agency or employer: the word Plumbridge was removed from all text on 2026-12-18. The Plumbridge logos (tab icon, footer symbol, Building at tile, badge icon, share image) and its colours and fonts stay.
- Colour exception: the four console knobs each have their own hover colour (pink, green, orange, blue), as in the reference. Everything else stays in the brand palette.
- Light and dark: a sun/moon button in the top bar (desktop and phone). The page always opens in light; dark appears only when the visitor picks it with the button, and that choice is saved (localStorage "theme") for later visits. An inline script in <head> sets data-theme on <html> before the first paint, so dark never flashes light. Dark uses Graphite #1d1f22 paper, Ivory #f4f2ec ink and the on-dark Brass #c49a5c. Switching cross-fades colours for 0.45s. Colours are tokens in styles.css (:root and :root[data-theme=dark]); page tints use rgba(var(--fg-rgb), a). The mat objects keep their own paper and dark ink in both themes, tool logos flip to light on dark, the footer swaps to the reversed lockup, and the woven waves re-read their colours on theme change.
- Brand: Plumbridge kit. Ivory `#f4f2ec` paper, Graphite `#1d1f22` ink, Brass `#a7804a` (the on-light brass). Official files in `media/brand/`: app icon (favicon), the Plumbridge symbol alone (footer; dark on light, reversed on dark), the share image (`og:image`; give it an absolute URL when the site goes live).
- Type: Manrope (headings, weight 600) and Inter (text), small and precise. Section labels are lowercase slashes (`/about`).
- Shape: panels 22px, cards 14px, everything interactive is a pill or a circle.
- No tilt anywhere. The only things that turn are the knobs and the contact badge, in place.

## Sections and what moves

| Section | Layout | Interaction |
|---|---|---|
| Top bar | Name and role left; About, How I work, Off the clock; "Available for work" pill | Gains a paper background after the first 40px of scroll |
| Hero | Grid paper, portrait in a tall capsule in the middle, large faded words (Web apps, AI agents, Cloud, Platforms, Mobile) behind it; bio and three focus areas along the bottom | Capsule rises in; words drift sideways and speed up with the scroll; capsule eases back as you scroll away |
| Ticker | One line of recent products | Drifts sideways, speeds up with the scroll |
| About | Statement, then a console in the reference style: four flat knobs (Architecture, Web and mobile, AI agents, Cloud), each a plain circle with a white tick and its letter badge stacked over its name (sized from the knob width, so it always fits), and a light in the corner. Below: a panel of woven waves (six thin grey strands flowing slowly, fading at both ends) with a coloured marker per knob riding a strand and labelled above or below; Tools of choice (pads) and Building at (Plumbridge pad with a slow live light) | Untouched knobs stay still. Hover a knob: it fills with its colour (pink, green, orange, blue), its light comes on, the waves fade out for its title and description, and it makes one full clockwise turn, then holds while hovered. On leaving, the colour and description go and the knob keeps turning clockwise slowly (about 16 degrees a second); hovering again pauses that and gives another full turn. Phone: a tap does the same, the description stays about 4 seconds. Drag turns a knob by hand; Enter or Space gives the full turn. Pads show their name in a dark pill joined by a thin line on hover (briefly after a tap on touch), flash, and send a ripple through the waves |
| How I work | Roadmap of five stages of working together: Discover, Architect, Build, Launch, and Run and improve (the ongoing "now" stage). Heading and counter ("3 of 5 stages") stick on the left. No companies or projects are named here, on purpose | A brass line fills as you scroll and ends on the last node; each stage lights up when the line reaches it; the counter ticks up; the last node pulses |
| Off the clock | Grid-paper mat with six objects, one per interest: a cinema ticket with a perforated stub, a manila luggage tag, a record sleeve with the disc peeking out, a taped sticky note, a receipt with a torn edge and a barcode, a polaroid holding a photo of a seaside café at dusk (Rishabh's own, public/media/photography/sea-cafe.jpg, cropped square around the horizon), and a coffee cup seen from above on a kraft coaster (latte art, steam rising; hover or tap stirs the coffee once around). Every object is a pile (a tap or click opens it; see below). The coffee, for example: three subcards peek out from under the coaster, and a tap or click (without dragging) spreads them on a circle around the object: every card centred at the same distance from the object, evenly spaced, the favourite in the middle of the arc and the others either side, each turned slightly outward. Cards are never nudged one by one; the whole arc turns around the object (starting from the direction of the mat's middle) until all of them fit inside the mat without touching anything, using the smallest circle that works while the other objects dim; tap again, tap elsewhere, Esc or a drag gathers them. The pill on the coaster does the same from the keyboard. Subcards, in pile order: Cold brew (most favourite, so it takes the middle of the fan), Americano (usual order), Iced latte (when it's a good one), each with its own mini cup. Phones get the same arc. Any object becomes a pile by adding a .pile of .subcard elements and a .pile__toggle pill inside the object (main.js, fanStacks). The other six piles (Cinema, Travel, Music, Training, Food, Photography) have three subcards each, styled as small versions of the object (mini tickets, luggage tags, record sleeves, sticky notes, receipts, polaroids), and their text is placeholder [in brackets] until Rishabh fills it in: Cinema = films, Travel = trips (three real photos now, no placeholders), Music = artists and albums, Training = routine and goals, Food = dishes and places, Photography = shots and gear (its three subcards are now real photos, see below). A card that closes returns to its old stacking order. The Travel subcards are photo tags (public/media/travel/): Shoja 2026, Baralacha La 2026 and A random cafe in Delhi 2025 (all real captions, no placeholders). The Photography subcards are small polaroids of Rishabh's own photos (public/media/photography/: xpulse.jpg, wish-locker.jpg, mist-dogs.jpg; resized to 520px wide and re-saved without metadata), each cropped square around its subject via --focus; captions are descriptive and can be reworded. All sit square to the mat | They drop onto the mat one by one on scroll-in and the polaroid develops. Hover lifts an object; on the record, the disc slides out and spins (also while dragging). Mouse: drag anything anywhere. Touch: a sideways swipe on an object drags it at once; holding still for 0.18s picks it up in any direction; a swipe that starts up or down scrolls the page. Drag offsets use the CSS translate property (outside the 72% phone scale), so objects stay exactly under the finger; limits come from on-screen positions. Objects stay inside the mat; the one you touch comes to the top |
| Contact | Heading and availability, a large capsule button over a faint "build", socials and a turning badge | Tapping or clicking the button slides the knob to the far end and turns it brass, with its arrow turning to point back, then opens the link once it points somewhere real; tapping again slides it back. Hover does nothing |

## Phone version (under 900px)

- Top bar: name, role and a short "Available" pill. Navigation moves to a Graphite dock in thumb reach (About, How I work, Off the clock, Start a project) with a pill that slides to the section in view.
- Hero: capsule under the top bar, sized from the screen height so it never meets the bio; bio and focus areas above the dock.
- Dials in a 2 by 2 grid; descriptions are shown at near full strength since there is no hover.
- How I work in one column; on the mat the objects are shown at 72% size in their own phone positions, on a 760px-tall mat.

## Placeholders to replace

- Interests on the mat: Cinema, Travel, Music, Training, Food, Photography and Coffee are the interests. Every pile now has real content (Food has no pile); no bracketed placeholders are left. Each is built from CSS, so swapping one means changing its object too.
- Contact: email rishabhdora2000@gmail.com (the Email button, and the Start a project capsule once its knob arrives, with the subject "New project"), LinkedIn, GitHub (01-rishabh) and Instagram (@rishabh.dora). Social links open in a new tab.
- All copy is a first draft.

## Performance

- Anything that moves every frame moves with transform or opacity only. The capsule's centring sits on an outer element and the motion on an inner one, so GSAP never freezes the centring in pixels.
- The word rows, ticker, roadmap, spinning knobs and the woven waves do no work while off screen. The waves are one small canvas; the knobs turn with transform only.
- Touch: native scrolling (Lenis on desktop only) and no live blur behind the top bar.
- Measured in the phone view on this PC (100 Hz): after the first pass, scrolling the whole page drops 2 single frames in 297. The very first pass after a reload drops more while images and layers are drawn for the first time. Check on a real phone.

## Behaviour notes

- Haptic ticks (knobs, pads, mat, contact, dock) fire on touch devices only.
- Reduced motion: no drifting rows, no entrance, no badge spin; dials sit upright and everything is visible.
- Libraries load from CDNs (GSAP 3.13, Lenis 1.1, Phosphor icons, Simple Icons for the tool logos). A production build would bundle them.

## Music card

Rishabh's rules: English, American pop, popular yet trendy, male artists (keep it manly), and every cover on the card is different (the sleeve never repeats a subcard cover). The sleeve stays minimal: it shows LOOM (Imagine Dragons, 2024), a single sun over a flat plain. Subcards: Beautiful Things (Benson Boone) for build nights, I Had Some Help (Post Malone) for the ride, A Bar Song (Tipsy) (Shaboozey) for the weekend. Covers live in public/media/music/ (360px JPGs, metadata stripped), taken from Apple's iTunes catalogue. They are copyrighted cover art shown at small size, not licensed.

## Cinema card

Subcards are Rishabh's films: The Social Network (David Fincher, 2010), The Big Short (Adam McKay, 2015), F1 The Movie (Joseph Kosinski, 2025). Text tickets, no posters.

## Food and Training cards

Food has no pile: it is a plain draggable receipt (no stack button). Training subcards cover an athletic build: Strength (compound lifts, a little heavier each week), Conditioning (sprints and cardio), Recovery (protein, sleep, rest days). No numbers or personal records, so nothing is claimed that is not known.
