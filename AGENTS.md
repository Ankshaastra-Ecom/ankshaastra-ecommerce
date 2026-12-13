# Project decisions

- Homepage discovery filters are URL search parameters and use the existing catalog; keep this visual redesign independent of payment-provider migration.
- The homepage uses the compact ProductCard variant so other product-list layouts remain unchanged.
- Products requiring size/frame choices open their detail page before a purchase action, preventing unconfigured cart items.
- The mobile capsule dock starts hidden and becomes available after pointer interaction or upward scrolling; hidden controls must not be focusable.
- Homepage carousel uses existing catalog photos and Embla, with manual controls and reduced-motion-aware rotation, avoiding generated hero artwork.
- Frontend interaction tests use Vitest/jsdom and mocked app contexts, never live customer accounts.

- Painting size and framing controls are native labeled selects for compact mobile selection; retain the existing variant pricing and cart identity.
- Painting prices are assigned per artwork group and size/frame tier in the catalog; preserve stable frame IDs so cart variants remain distinct.
- `src/lib/painting-selection.ts` constructs painting cart variants; color-specific finish IDs prevent different colors from merging into one cart line.
