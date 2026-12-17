// FALLBACK ONLY. Do not add this while the Google & YouTube app (for GA4_ID / ADS_SEND_TO)
// or Facebook & Instagram app (for Meta) reports purchases: that would double count.
// Shopify admin -> Settings -> Customer events -> Add custom pixel. Permission: Required (Marketing + Analytics).
// Leave an ID empty to switch that destination off.
const GA4_ID = '';        // G-XXXXXXXXXX
const ADS_SEND_TO = '';   // AW-XXXXXXXXX/label (if set, keep the imported GA4 purchase SECONDARY)

window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

const tagId = GA4_ID || ADS_SEND_TO.split('/')[0];
if (tagId) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
  document.head.appendChild(s);
  gtag('js', new Date());
  if (GA4_ID) gtag('config', GA4_ID, { send_page_view: false });
  if (ADS_SEND_TO) gtag('config', ADS_SEND_TO.split('/')[0]);
}

analytics.subscribe('checkout_completed', (event) => {
  const c = event.data.checkout;
  const orderId = c.order && c.order.id ? String(c.order.id).split('/').pop() : null;
  if (!orderId) return; // never invent an identifier
  const data = {
    transaction_id: orderId,
    value: c.totalPrice.amount,
    currency: c.currencyCode,
    page_location: event.context.document.location.href,
  };
  if (GA4_ID) {
    gtag('event', 'purchase', Object.assign({
      send_to: GA4_ID,
      items: c.lineItems.map((l) => ({
        item_id: String((l.variant && l.variant.id) || l.id).split('/').pop(),
        item_name: l.title,
        quantity: l.quantity,
        price: l.variant && l.variant.price ? l.variant.price.amount : undefined,
      })),
    }, data));
  }
  if (ADS_SEND_TO) gtag('event', 'conversion', Object.assign({ send_to: ADS_SEND_TO }, data));
});
