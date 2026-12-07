# Cognova Technologies

Website for Cognova Technologies, Singapore. *Become more.*

The site is the Cognova company site plus a signed-in account page, Cognova Learn, for SkillPacks, Studio bookings and certificates. The account page opens from the avatar button in the header. Company content follows `Cognova.md`, the Cognova brand and content reference.

## Preview

Run `python3 -m http.server 4173 --directory dist` and open http://localhost:4173. No installation or build step is required.

## Pages

- **Overview** (`#overview`): the product page, in the look of commit 1ff1ad9 with the animated brand mark in the hero. The "Become more." hero (with a Watch the film link that opens the product film in a dialog), key numbers, the SkillPack fields with prices, how it works in three beats (Map, Compute, Write), products, impact, the Access Initiative, our mission with vision and values, milestones, a short FAQ and a closing call to action. The footer carries link columns and the important safety information.
- **Leadership** (`leadership.html`): an index of the full team, with a profile page for each executive. It shares the main site's header and footer.
- **Technology** (`#technology`): how Synthetic Learning works, on one page without a sidebar. The system diagram, the seven-stage pipeline (Prime, Read, Mirror, Synthesize, Verify, Write, Consolidate), the five core technologies with one visual each (including the 360° Sync scanner), what it does and doesn't do, and the research as a formal reference list (four foundational papers and two of Cognova's own). The hero and diagram fit one screen at common laptop sizes.
- **SkillPacks** (`#marketplace`): the Marketplace, with prices, study time saved and pack details. Cognova's own packs (1–48) carry photography; every other pack gets a cover drawn from its field (gradient, field symbol, publisher and title), so no pack is left blank.
- **My account (Cognova Learn)**: Maya Tan's member dashboard, labelled Cognova Learn in its sidebar. My learning shows her Spanish SkillPack moving through the seven-step pipeline, with timestamps and results (the Mirror is erased after Write). Cart holds selected SkillPacks. Sessions shows upcoming and past sessions and a world map of Cognova Studios; selecting a city, or the Book a session button, opens the booking flow. Brain & Vault shows an animated wiring map with the Spanish delta, sealed scans and rollback. Certificates are digital credentials, each with a live Verified status, a score ring drawn from its ID and a verification record with a shareable link. The account's date is Friday 9 June 2045.

The sticky header switches between Overview, Technology and SkillPacks (the Marketplace), Apple-style, with Maya's account on the right. `#account` opens the account page directly, `#book` opens the booking flow and `#book/<city>` books a specific Studio. The older `#learn` and `#store` links still work.

## Interactions

The Product Ecosystem tabs support mouse, touch and keyboard navigation (Left, Right, Home and End). The animated brand mark in the hero pauses when off screen and respects reduced-motion preferences, as do the credential animations.

## Files

- `dist/index.html`: page content and structure
- `dist/style.css`: responsive styling and CSS 3D geometry
- `dist/app.js`: page switching, product tabs and pointer interaction
- `dist/catalog.js`: SkillPack catalog
- `dist/learn.js`: the account dashboard: pipeline, SkillPack store and drawn covers, bookings and Studio map, wiring-map animation and digital credentials
- `dist/assets/`: logo and leadership portraits
- `dist/media/`: product photography, film, Studio and SkillPack images used by the Technology page, Marketplace and account

Fonts load from Google Fonts with local fallbacks. Selections and bookings are kept in the browser's local storage.

For the dev preview, `.claude/launch.json` serves `dist` on port 4173.

## Deployment

`.github/workflows/pages.yml` publishes `dist` to GitHub Pages when pushed to `main` or run manually. Resource paths support hosting under a repository subpath.
