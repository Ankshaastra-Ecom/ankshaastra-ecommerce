import { PHONE_EMAIL_DOMAIN } from '@/context/AuthContext';
import { toE164, type BuyerIdentity } from '@/lib/shopify-storefront';

/** Buyer details from the site login. A phone-login placeholder address is never sent as an email. */
export function buyerIdentityFromUser(user: { email?: string | null; phone?: string | null } | null): BuyerIdentity {
  if (!user) return { countryCode: 'IN' };
  const email = user.email && !user.email.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? user.email : undefined;
  const phone = toE164(user.phone) ?? (user.email?.endsWith(`@${PHONE_EMAIL_DOMAIN}`) ? toE164(user.email.split('@')[0]) : undefined);
  return { countryCode: 'IN', ...(email ? { email } : {}), ...(phone ? { phone } : {}) };
}
