# Roadmap

## Done
- [x] Remove simulated purchase ticker; fix supplied homepage banner addresses for Vercel and reserve desktop/mobile proportions. Verified banner loading, Saraswati's Shopify photo, four desktop/two mobile columns and no overflow at 1280px/393px; 183 tests passed. Vercel deployment remains with the owner.
- [x] Show only products, categories and painting options listed in live Shopify, with skeletons, sold-out items kept, an unavailable page, and the full list kept when Shopify fails. 182 tests and 393px/1280px browser checks passed; checkout untouched.
- [x] Keep only paintings and crystal bracelets; offer four painting sizes and floating frames with 17×23 Black Floating Frame default. Remove public reviews/ratings, header consultation links, painting share controls and product PIN/delivery checks. Match mobile photo-first gallery with four bordered thumbnails and two-line title; verify four homepage assurances. All 167 tests and mobile/desktop checks passed; payment settings untouched, Vercel release unverified.
- [x] Keep only the supplied desktop/mobile Vastu homepage banner; remove homepage help/intention/discount sections, show four paintings by default, remove Yantra category navigation, and update public contact email to enquiry@ankshaastra.in. Mobile/desktop browser checks and 10 focused tests passed; payment settings unchanged, Vercel release unverified.
- [x] Fill painting collection cards edge-to-edge and add the ivory/terracotta/brass direction compass to the homepage and painting collection. Verified direction selection, thumbnail switching, reload, empty states, 44px controls, dropdowns, and no overflow at 320px/393px/desktop; 16 focused tests passed. Payment settings unchanged; Vercel release unverified.
- [x] Redesign painting size/framing as tappable options and remove obsolete commented copies, five unused source files, and two unused images. Checked 320px/393px/desktop, Shopify selection reload, and 33 focused tests; payment settings unchanged.
- [x] Restore the original six Vastu infographic banners and hide the newsletter on individual painting pages only.
- [x] Complete all seven Vastu painting page updates: hide breadcrumbs, thumbnails below image, price then description, four trust points in one row, remove suggestions, rename recently viewed, and label sticky Add to Cart. Checked 320px/393px and desktop; 38 focused tests passed. Vercel release remains unverified.
- [x] Complete the ivory/charcoal/terracotta theme across remaining calculator and landing pages, retire the mobile shortcut dock, and refine the full-width purchase strip with measured WhatsApp spacing. Rechecked 320px/393px and desktop layouts, restored the mocked Magic Checkout suite, and passed 24 focused tests. Live mobile Buy Now opens Magic Checkout in one tap without an intermediate page; no payment completed.
- [x] Refine Vastu painting collection, cards and product pages in the ivory Imperial Atelier style; desktop/mobile checks and 48 focused tests passed without changing checkout.
- [x] Buy Now and the cart checkout buttons open Magic Checkout directly (no intermediate checkout page); delivery copy is 3–5 days after dispatch with a made-to-order note for paintings.
- [x] Simplify the post-payment Thank You page; confirmed Magic Checkout orders without a hosted link clear the cart and open it. Verified desktop/mobile, reload, and eight focused tests without a live payment.
- [x] Verify the shopping improvements with 101 passing tests plus mobile/desktop checks of discovery, cart tiers, prepaid totals, painting choices, and shipping policies. No live payment or order was created.
- [x] Complete focused carousel messaging, category/intention discovery, Help Me Choose, connected search/filter/sort, new-arrival labels, and compact product purchase actions.
- [x] Apply approved bracelet quantity tiers (2: 20%; 3+: 25%), larger-saving-only coupons, extra 2% prepaid savings, first-order WELCOME validation, and consistent cart/checkout totals.
- [x] Add deterministic bracelet/mala ritual pairings, remove the advertised-but-unapplied 5% bundle discount, and display accurate selected totals.
- [x] Add product PIN-format checking, policy links, delivery estimates, and consistent PAN India free-shipping messaging. Keep automated abandoned-cart emails excluded.
- [x] Skip review/photo/certificate additions at the owner’s request. Preserve existing review/certification content unchanged.
- [x] Remove excluded Meta Pixel loading and provider purchase calls.
- [x] Polish the compact painting selection area with separate Black, White, and Brown floating-frame choices; verified distinct cart lines and prices on mobile/desktop, with all 78 tests passing.
- [x] Update screenshot-approved prices for nine Vastu paintings across six sizes and four framing tiers; add Export Business Booster, Shree Yantra & Blooming Lotus, and Sacred Swastik with supplied photos. All 55 tests passed; mobile/desktop prices and cart verified.
- [x] Replace the homepage first screen with a product-photo carousel.
- [x] Add compact category shopping and four product boxes with visible purchase actions.
- [x] Reveal the mobile capsule dock after touch or upward scrolling.
- [x] Verify mobile/desktop shopping and dock behavior; ten interaction/selection tests passed.
- [x] Apply Amethyst Royal theme (deep amethyst on soft cream) across the store: tokens, buttons, cards, gradient headlines.
- [x] Fix missing Vastu Paintings banner on the shop page.

## Open
- [ ] Verify the alternating homepage sequence and four collection links, then save for Vercel.
- [ ] Release the existing orange heritage design through Vercel; Dec 25 live check still shows the old purple theme and purchase strip. Waiting on the owner's Vercel deployment; do not publish through Lovable hosting.
- [ ] Make the linked Goddess Lakshmi Vyapar Samridhi product Active in Shopify so its saved description can appear on /product/vpt-62; waiting on the owner.
- [ ] Add Kamdhenu Vatsalya with supplied prices; waiting on its product photos.
- [ ] Master Platform Phase 1 — customer CRM, inventory movement logs, branded GST invoices, Resend email. Waiting on user go-ahead.

## Shopify integration (Dec 14, 2026)
- Done: Shopify prices/variants/availability, Shopify cart + discount codes, hosted checkout, webhook receiver code, Shopify invoice, tests.
- Waiting on owner: apply order-sync database change, webhook secret + registration, Shopify inventory/prices, Shopify discounts for offers, COD/invoice-email policy.
