# The Dusty Study — Roadmap

A cozy phone game: cobwebs grow in a candlelit study while you're away, and you sweep them away a few times a day. Clearing earns **silk**, which buys tools and decorations.

## How to use this doc

Pick one item (or two small ones), copy its **Prompt** into a new message, and play the result before moving on. Items are roughly in the order I'd do them. **Size:** S = one short session, M = a longer one, L = several steps.

When an item is done, tick its box and add a one-line note under it if anything changed from the plan.

---

## Where things stand (Dec 2026)

- **Live at https://gperfar.github.io/dusty-study/** (GitHub Pages, from the public repo `gperfar/dusty-study`, branch `main`). Pushing to `main` updates it within a minute or two; installed copies pick up the update on their next launch.
- **Files** (no build step): `index.html` is the page; `css/style.css` the styling; `js/` holds the game as plain scripts that load in order and share one scope: `core.js` (config, canvas), `webs.js` (web shapes and spots), `state.js` (shop catalogue, saving, spawning), `physics.js` (threads, sweeping, input), `audio.js` (sound, ambience, haptics), `sky.js` (time of day, weather, the view from the window), `room.js` (drawing the study), `conservatory.js`, `library.js`, `attic.js` and `observatory.js` (each room's web spots, drawing, light and decorations), `spiders.js` (species, spiders on webs, catching, the journal), `premium.js` (two premium decorations per room, drawn on each room's `under` layer), `render.js` (webs, tools, effects), `ui.js` (shop, settings, hints, save book), `main.js` (loop and start-up). `sw.js` gives offline play: **add any new file to its list and bump `VERSION`**. `manifest.webmanifest` and `icons/` make it installable. For local testing, run `python3 -m http.server 8000` in the project folder.
- **Save book** (bottom of the shop): copy a save code and load it on another phone or address.
- **Settings** (gear, top right): sound effects, rain sounds, clock and candle ambience on/off, use my location for weather, and start over. Settings and first-time hints are stored per phone, separate from the save.
- **Webs look alive:** dewdrops that twinkle, a sheen drifting across the threads, sparks on snaps, and webs that appear while you play are spun strand by strand.
- **Rooms:** the house grows room by room. The Study is free; the Conservatory (a Victorian glasshouse whose glass walls and roof show the live sky) unlocks for 8,000 silk, then the Library (two storeys of books, a gallery, a rolling ladder and a real fire) for 20,000, the Attic (under the roof, the dustiest room, with a round window) for 40,000, and the Observatory (a dome with an opening slit onto the live sky, a great telescope and an orrery) for 65,000 (room prices lowered in Dec 2026 after playtesting). Each opens neglected, full of dusty webs. Every unlocked room grows its own webs while you're away; tabs at the bottom switch rooms (with a count of webs waiting in each) and tease the next room. Each room has its own decorations. The daily bonus needs the whole house spotless.
- **Spider journal:** about 1 web in 8 brings a small, friendly spider (up to 3 per room; golden webs can bring the golden silk orb-weaver, giant webs Darwin's bark spider). Press and hold one (about a third of a second, with a big gold ring around the finger) to catch it; a short close-up then plays away from the finger: the glass comes down, a card slides under, and the spider is set free in a little garden scene (birdsong by day, crickets at night). Tap to skip. A new species opens the journal on its freshly pasted-in page. 15 species (5 of them common in Argentina), each tied to rooms, time of day, weather or decorations; the journal (book button) shows a watercolour drawing, where and when it was found, and trivia, with hints for the missing ones. +200 silk per new species, +100 for catching one you already know. Spiders can be turned off in Settings.
- **Premium decorations** (Dec 2026): two per room, 35,000 to 120,000 silk: silk Persian rug and crystal chandelier (study), climbing roses and hanging terrariums (conservatory), marble bust and grand floor globe (library), fairy lights and cushion nook (attic), painted nebula dome and planetarium lamp (observatory). Like every decoration, they can be shown or hidden.
- **Layout:** the room is fitted between the top bar and the room tabs, so the interface never covers webs or spiders; messages hide as soon as you touch the room. Spiders are drawn larger with a pale outline and a soft glow so they stand out.
- **Journal reward:** finding all 15 species earns "Framed spider watercolours" (all fifteen in one gilt frame, hung in place of the study's portrait), with a celebration; listed in the shop as earned, not bought.
- **Gramophone music:** once the gramophone is owned, a soft original waltz (music-box tone through a muffled "old record" filter, with faint crackle) plays in the study only; switch in Settings → Sound.
- **Painterly finish:** a watercolour-paper texture over every room, wood grain on the floors, wainscot and wooden furniture, and soft shadows where furniture meets the floor (`js/finish.js`).
- **Living details:** a moth circles a lit lamp now and then after dark, a butterfly visits the conservatory's flowers by day, birds cross the windows by day and a leaf blows past (more often in autumn), the study's drapes stir in a slow draught, and the tea steam curls (`js/life.js`).
- **Light that moves through the day:** the sun crosses the window from left to right with the real clock (real sunrise and sunset once the weather has loaded). Its light swings across the room, falls as the window's shape on the study floor, reaches further and turns golden when the sun is low, and leans through the conservatory glass and the attic's round window. Moonlight falls straight in.
- **Sliding between rooms:** the rooms slide past each other in tab order, with a dark door frame at the seam (a plain fade if the phone asks for reduced motion).
- **December touches** (`js/seasonal.js`): from 1 December to 6 January (Día de Reyes) every room gets festive touches drawn over its decorations: a lit tree on the study's window sill and garlands, stockings over the library fire, poinsettias in the conservatory, a garland and a box of ornaments in the attic, a star on the observatory telescope. No fake snow: the weather stays Rosario's real summer.
- **Working instruments** in the Observatory (`js/instruments.js`; the sky itself is worked out in `js/astro.js`, on the phone, with no internet). Tap one to look closer; a tap that sweeps a web away doesn't open anything. Each has a "How it works" view with a moving cutaway.
  - *Great telescope:* the Moon in tonight's real phase and tilt, Venus with its phase, Jupiter with its four moons where they really are, and Saturn with its rings at their real angle, plus when each rises or sets.
  - *Orrery:* the planets where they are today. Drag round the dial to wind time (up to 100 years either way), or let it run.
  - *Round star chart:* the stars, constellations, Moon and planets over Rosario (or the player's place) right now. Drag to turn the night.
  - Checked in Dec 2026 against NASA's JPL Horizons: the Sun, Moon and planets are within 0.1 degrees.
- **Letters** (`js/letters.js`): a little box with a word lock on the study desk. The word is given in real life, on paper; it's typed once. Inside is a first letter; the first folded note turns up on the desk two minutes later, and then one every 2 to 4 days (never more than one at a time; an envelope on the Study tab says so from other rooms). A note can belong to a day, and turns up on it, or up to 2 days late. Each is found once and kept in the Letters half of the journal, with its date. "Start over" never loses them. Nothing shows until there are letters.
  - The real letters and the word live in `private/letters.txt`, which is never committed. `node tools/letters.mjs` scrambles them (AES-GCM, with a key made from the word) into `js/letters-data.js`. After changing letters, run it, bump `VERSION` in `sw.js`, then commit and push.
  - Fixing a letter she has already found makes it count as a new one; the old copy stays in her journal.
  - To try it: show the testing buttons and tap **letter** once the box is open.
- **Special dates through the year** (`js/holidays.js`; the calendar itself is in `js/seasonal.js`), each with something in all five rooms and a one-time note:
  - **Valentine's** (7–15 Feb): paper hearts, roses, love letters, and a heart constellation in the observatory.
  - **Easter** (the week before to Easter Monday, calculated each year): painted eggs, nests and a chocolate rabbit.
  - **Fiestas patrias** (18–25 May, 17–20 Jun, 5–9 Jul): celeste and white bunting, escarapelas, ceibos, and a steaming mate.
  - **First days of spring** (18–30 Sep): blossom garlands, lapacho branches, tulips, and petals past the windows. Moves to March if the player's location is in the north.
  - **Halloween** (20 Oct–2 Nov): pumpkins that glow after dark, paper bats, a witch's hat on the telescope, and a shy ghost in the attic. Never any pretend cobwebs.
  - **New Year** (nights of 31 Dec and 1 Jan): silent fireworks outside every window.
  - One switch for all of it in Settings → Seasons, which also says what's next. To preview them, show the testing buttons and tap **season**.
- **Daily rhythm:** the first spotless study each day gives +50 silk; a quiet streak ("· 3 days") shows next to the tidy percentage from 2 days on, and simply disappears if a day is missed. No penalties.
- **Sky and weather:** dawn, day, dusk and night follow the phone's clock and blend smoothly; daylight brightens the room and the beam through the window changes colour. Weather (clear, a few clouds, overcast, rain, thunderstorms with lightning, snow on the sill, fog) and sunrise/sunset are **Rosario's real ones by default** (`HOME` in `js/sky.js`), from Open-Meteo (free, no account), refreshed every 30 minutes. **Use my location** in Settings switches to the phone's own weather (location rounded to ~10 km, sent only to Open-Meteo). Before any weather has loaded, the study falls back to its own "storybook" weather.
- **Web variety:** golden webs (1 in 20, triple silk, +100 bonus), old dusty webs (first pass knocks the dust off, more of them after 2+ days away), and a giant web after 5+ days away (+150). Half-cleared webs are remembered exactly.
- **Room:** dark academia study with a bookcase, writing desk and chair, gothic window, banker's lamp and candles. Webs can grow in 22 spots, and a spot can hold a second web once every spot has one.
- **Webs:** simulated threads that stretch and snap. One new web per room every hour away (tuned from 3 hours in Dec 2026 after playtesting), up to each room's cap (32 in most rooms, so about a day and a half away fills a room). Saved on each phone (`localStorage`).
- **Cleaning tool levels:** feather duster (holds 70) → ostrich plume (1,500) → lambswool (4,000) → Grand Duster (9,000) → brass hand vacuum (20,000) → Copper Steam Vacuum (45,000, holds 450). Vacuums pull loose threads toward the nozzle and swallow broken-off pieces, but anchored threads still need sweeping and the bag still fills, so a full room takes several trips.
- **Each tool and sweep looks its own way** (`js/tools.js`): plain feathers that drop dust, curling ostrich plumes that shed wisps, a puffy lambswool ball that sheds tufts, the plum-and-gold Grand Duster trailing gold dust, a brass vacuum with a spinning fan, and a copper one with a pressure gauge, a whirl of air and steam. The sweep leaves a trail as wide as its reach: a faint wisp (narrow), a soft ribbon (broad) or a golden arc with glints (sweeping arc). The shop shows each as a small moving picture. Trails and sheddings are off if the phone asks for reduced motion.
- **How the two upgrades combine:** they are separate and both always count.
  - *Cleaning tool* sets how many bits of web fit before lifting the finger to empty it (70 / 110 / 160 / 230 / 320 / 450). One is in hand at a time; buying a level puts it in hand, and older ones can be picked again in the shop.
  - *Sweep width* sets how far from the finger threads are caught: narrow (16), broad (20, +25%), sweeping arc (24, +50%). Nothing to equip: it applies to every tool at once, and the ring around the tool grows to match. The shop shows it as "Always on".
  - *Suction* comes only with the two vacuums: loose threads are drawn in from 46 (brass) or 64 (copper) away. Dusty webs still need a sweep first.
- **Shop:** 6 cleaning tool levels, 2 sweep-width upgrades (3,000 / 10,000), and 12 decorations from 400 to 20,000 (fern, tea, sconce, rubber plant, ivy, pressed flowers, gramophone, tartan throw, owl, chess set, a wall clock showing the real time, brass telescope), listed cheapest first. Owned decorations can be shown or hidden. About 170,000 silk for everything: a long-term goal measured in months.
- **Testing buttons** (hidden: tap the tidy counter 5 times quickly to show or hide them): +3 h, +1 day, +4 days, sky (cycles every time of day and weather), season (previews each special date), +1000 silk, reset.

**Known gaps**
- No haptics on iPhone (web pages can't vibrate there; see item 17).

**Tuning numbers:** each room's unlock `cost` and web cap `max` are in `ROOMS` (`js/webs.js` for the study, `js/conservatory.js` for the conservatory); `SPAWN_MS` (time per new web) and `CLEAR_BONUS` in `js/core.js`; `MAX_PER_SPOT`, `GOLD_CHANCE` / `DUSTY_CHANCE` / `GIANT_AFTER_MS`, and the `TOOLS` (prices, capacities, vacuum suction) and `DECOR` tables in `js/state.js`.

**House rules**
- No cats. Spiders are welcome but always friendly-looking and never harmed: sweeping makes them scurry away, and caught ones are set free in the garden. They can be switched off in Settings.
- Keep the dark academia look: warm candlelight, dark wood, deep greens and reds, serif type.
- Comfort over complexity: decorations are for looks and coziness, not stats or extra mechanics.

---

## Phase 0 — Safety net

### [x] 0. Put the project in git — S
**Why:** every later change becomes easy to review and undo.
> **Prompt:** Initialize a git repository for this project, add a sensible `.gitignore`, and make a first commit of the current game and roadmap. Don't push anywhere yet.

Done Dec 2026: local repo on `main`, not pushed anywhere.

---

## Phase 1 — Polish what's there

### [ ] 1. Tuning pass — S
**Why:** the numbers are guesses. After a few days of real play you'll know whether webs come too fast, the duster fills too soon, or prices feel off.
> **Prompt:** We've played The Dusty Study for a few days. Here's how it felt: _[webs too fast/slow, duster fills too fast/slow, threads too easy/hard to snap, shop too cheap/expensive]_. Tune `SPAWN_MS`, each room's web cap (`max`), rare web chances, tool capacities and vacuum suction, thread snap strength and shop prices to match, and move all tuning numbers into one clearly labelled config block at the top of the script.

### [x] 2. Hide the testing buttons — S
**Why:** the +3 h / +1000 silk buttons make it too easy to cheat.
> **Prompt:** Hide the testing buttons (+3 h, +1 day, +4 days, +1000 silk, reset) behind a secret gesture, for example long-pressing the "The Dusty Study" title or tapping the globe 5 times. Keep them working for us.

### [x] 3. Sound and settings — M
**Why:** the snaps are synthesized blips. Richer sound sells the coziness, and some people will want silence.
> **Prompt:** Improve the sound of The Dusty Study: softer, silkier thread snaps with variation, a gentle dusty whoosh when shaking out the duster, and optional quiet ambience (rain on the window, a ticking clock, the candle crackling). Add a small settings button with sound on/off, ambience on/off, and "reset progress" with a confirmation. Keep it in the dark academia style.

Done Dec 2026: audio uses the 'ambient' session on iPhone, so it follows the silent switch and doesn't interrupt music.

### [x] 4. First-time hints — S
**Why:** a new player doesn't know to press and swipe, or that the duster must be shaken out.
> **Prompt:** Add gentle first-time hints: on the very first visit, a ghostly hand shows the swipe gesture over a web; the first time the duster fills, explain "lift your finger to shake it out"; the first time silk reaches the cheapest shop price, nudge toward the shop. Each hint shows once and is remembered.

### [x] 5. Prettier webs — M
**Why:** the webs are the star of the game.
> **Prompt:** Make the webs more beautiful: tiny dewdrops that catch the candlelight, a faint shimmer as threads sway, a small spark when a thread snaps, and when a new web appears while the game is open, animate it being spun strand by strand instead of fading in. Keep performance smooth on a phone.

---

## Phase 2 — Deeper game loop

### [x] 6. Split the code into files — M
**Why:** `index.html` is past 1,000 lines. Splitting it now makes everything after this easier and safer.
> **Prompt:** Split `index.html` into a few plain JavaScript modules (physics, webs and spots, room drawing, decorations, shop, audio, save data) plus a CSS file, without changing any behaviour. No build tools unless really needed; it must still run with `python3 -m http.server`.

### [x] 7. Remember half-cleared webs — S
**Why:** coming back to find a half-swept web whole again feels unfair.
> **Prompt:** Save the state of partially cleared webs, so that closing and reopening the game shows them as they were left (broken threads stay broken) instead of whole again.

### [x] 8. Web variety and rare webs — M
**Why:** surprises make the 2–3 visits a day worth it.
> **Prompt:** Add web variety: an occasional rare golden web worth lots of silk, old dusty webs that need two passes, and after a long absence (5+ days) one giant web across a big part of the room. Make rare webs feel special when found (a glint, a sound, a toast).

### [x] 9. Daily rhythm and streaks — S
**Why:** rewards the "open it a couple of times a day" habit.
> **Prompt:** Add a gentle daily rhythm: a small "morning tidy" bonus for the first full clean of each day, and a tidy streak (days in a row with at least one full clean) shown subtly in the HUD. No punishment for missing a day; the streak just quietly restarts.

### [—] 10. Cozier room, richer harvest — S
**Skipped by choice (Dec 2026):** decorations stay purely for comfort and looks, with no extra numbers attached. Don't bring this back unless asked.
**Why:** gives decorations a purpose beyond looks.
> **Prompt:** Make decorations matter: each decoration adds a little "coziness", and coziness gives a small bonus to silk per web. Show the coziness level in the shop. Optionally, the cozier the room, the slightly more often webs appear, so it stays a fair trade.

### [x] 11. More decorations, and rearranging — M
**Why:** more things to save up for, and her own touch on the room.
> **Prompt:** Add 6 more dark academia decorations to the shop (for example a candelabra, a stack of letters with a wax seal, a chess set, a pressed-flower frame, a velvet armchair throw, a brass telescope), with prices that extend the progression. Let decorations be shown or hidden from the shop so the room can be customized. No cats.

---

## Phase 3 — More places to tidy

### [x] 12. Day and night — M
**Why:** the room changes with the real clock, so every visit looks a little different.
> **Prompt:** Make the study follow the real time of day: soft morning sun through the window, warm afternoon light, candlelit dusk, and the current moonlit night. Blend smoothly between them, and keep the webs readable in every lighting.

Done Dec 2026, extended with real weather: Rosario's by default, the phone's location if chosen (Open-Meteo), storybook weather as an offline fallback.

### [x] 13. A bigger house: the Conservatory — L
Done Dec 2026: the room system (unlocking, per-room webs and decorations, room tabs) plus the Conservatory with 5 decorations (lemon tree, orchids, wicker armchair, string lights, stone fountain).

**How to add a room:** make `js/<room>.js` (copy `conservatory.js`): its web spots (plus a giant web spot), an entry in `ROOMS` with name, `short`, `cost`, `max`, `teaser` and `welcome`, push it onto `ROOM_ORDER`, its decorations into `DECOR` with `room: '<id>'`, and `draw` / `decor` / `light` functions. Load it in `index.html` after `conservatory.js`, and add it to `sw.js` (bump `VERSION`).

### [x] 13b. The Library — L
**Why:** the next big goal after the Conservatory.
> **Prompt:** Add the Library as the next room (after the Conservatory), following the "how to add a room" notes in ROADMAP.md item 13. Two storeys of bookshelves with a gallery and a rolling ladder, a fireplace with a real fire, a reading armchair, a tall arched window showing the live sky. Unlock cost around 30,000. Around 20 web spots that make sense in the room (shelf corners, ladder rungs, the mantelpiece, the gallery railing) plus a giant web. Five library decorations, dark academia style, no cats.

Done Dec 2026: 20 web spots plus a giant web; decorations: candelabra, ivy on the gallery, velvet footstool, brass floor lamp, stained-glass window. The fire crackles more in here.

### [x] 13c. The Attic — L
> **Prompt:** Add the Attic as the next room after the Library, following the "how to add a room" notes in ROADMAP.md item 13. Sloping beams, a round window showing the live sky, old trunks, a dress form, stacked paintings, a rocking chair under a dust sheet. It's the dustiest room: more dusty webs and a higher web cap. Unlock cost around 60,000. Five attic decorations (cosy finds, no cats).

Done Dec 2026: web cap 36 and a 45% dusty share (`dusty` in its `ROOMS` entry); decorations: uncover the rocking chair, drying herbs, patchwork quilt, wooden rocking horse, dollhouse.

### [x] 13d. The Observatory — L
> **Prompt:** Add the Observatory as the final room, following the "how to add a room" notes in ROADMAP.md item 13. A domed room with an opening slit showing the live sky (stars at night, weather), a great brass telescope, star charts, an orrery. Unlock cost around 100,000. Five observatory decorations.

Done Dec 2026: decorations: celestial globe, stargazing chaise, brass astrolabe, armillary sphere, meteor showers (shooting stars in the slit on clear nights). The house is complete: five rooms.

---

## Phase 4 — Ship it to the phones properly

### [x] 14. Install it like an app (PWA) — M
**Why:** right now the game needs the Mac running and home Wi-Fi.
> **Prompt:** Turn The Dusty Study into a proper installable web app: app manifest, home-screen icon in the dark academia style, a service worker so it works offline, and full-screen on iPhone. Then help me host it for free (for example GitHub Pages) so it works anywhere.

Note: moving to a new web address starts with fresh save data, so do this before you've built up much progress, or ask for a save export/import step.

Done Dec 2026: manifest, icons, offline service worker, hosted on GitHub Pages. If you change the list of files the game needs, bump `VERSION` in `sw.js`.

### [x] 15. Back up and move save data — S
**Why:** protects progress when switching phones or hosting.
> **Prompt:** Add an export/import option for save data (for example a code to copy or a file), so progress can be moved between phones or web addresses.

Done Dec 2026: the Save book section in the shop.

### [ ] 16. Gentle reminders — M (needs 14 or 17)
**Why:** "the spiders have been busy" pulls you back without nagging.
> **Prompt:** Add optional, gentle notifications: at most one or two a day, sent only when a fair number of webs have grown, with dark academia phrasing. Easy to turn off.

### [ ] 17. Real iPhone app with haptics — L
**Why:** the only way to get a buzz on every thread snap on iPhone, plus reliable notifications.
> **Prompt:** Package The Dusty Study as a native iPhone app using Capacitor, with real haptic feedback on every thread snap and when the duster fills. Walk me through installing it on our two iPhones from this Mac.

Note: installing on your own phones is free but has to be redone every 7 days. TestFlight or the App Store needs an Apple Developer account ($99/year).

---

### [x] 18. Spider journal — M/L
Done Dec 2026 as agreed: on by default, press-and-hold to catch, 15 species (the 12 proposed plus 3 Argentine ones: spiny orb-weaver, communal orb-weaver, green lynx spider), +200 silk per new species and +10 per release (raised to +100 after playing). Species, chances and trivia live in `SPECIES` at the top of `js/spiders.js`.

### [x] 19. Things to tap in every room — M
Done Dec 2026: books (our own tales in the study; old poems and a small encyclopaedia in the library), a botanical plate for every plant with a watering can, a wind-up music box and a trunk of keepsakes in the attic, plus the portrait, the owl, the gramophone and the fire. Texts live in `js/books.js`: to add a page, add an entry. **Only our own words or poems old enough to be out of copyright.** Places to tap are in `CURIOS` in `js/curios.js`, and each opens in the panel from `js/instruments.js`. A tap that sweeps a web never opens anything.

### [x] 20. Rooms that sleep — M
Done Dec 2026: the key beside the room tabs opens the house keys. A room put to bed grows no webs and loses nothing: its webs wait in the save until it's woken. Free, any time, and one room always stays awake. The daily tidy bonus counts only the rooms that are awake. **Any new room should add its dust sheets to `COVERS` in `js/sleep.js`.**

## Someday / maybe
- **Shared household:** both phones tend the same study, and either person's cleaning counts.
- **Personal dates:** birthdays and anniversaries, entered in Settings and kept only on the phone (the site's code is public).
- **A garden to visit:** where the freed spiders live, with no webs to clean.
- **Collection book:** a leather journal that records rare webs found and decorations owned.
