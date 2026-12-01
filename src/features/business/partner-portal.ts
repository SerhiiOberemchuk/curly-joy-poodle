// The partner cabinet is hosted by the shop's CRM (Obriym). Its sign-in is one
// page for every supplier, and `?from={shop}` is what makes it greet a partner
// with THIS shop's name and logo instead of a generic screen.
//
// The shop's address comes from one of two places, the explicit one first:
//  1. `PARTNER_PORTAL_URL` may be the whole link the CRM shows under
//     "Посилання для вашого сайту" (`https://…/portal?from=shop`);
//  2. otherwise the buyer account's own address, which the CRM already reports
//     (`https://shop.obriym.app/account`) — the same shop address names both.
// With neither, the links stay the plain ones: a partner still signs in, just
// without the shop's name on the screen.

const DEFAULT_PORTAL_URL = "https://obriym-crm.com/portal";
const SHOP_HOST_SUFFIX = ".obriym.app";
const SHOP_ADDRESS = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PartnerPortalLinks = {
  /** Where a partner types the connection code the shop gave them. */
  join: string;
  /** The partner cabinet's sign-in. */
  signIn: string;
};

/** `https://shop.obriym.app/account` → `shop`; anything else → null. */
export function shopAddressFromAccountUrl(
  accountUrl: string | null,
): string | null {
  if (!accountUrl) return null;
  let host: string;
  try {
    host = new URL(accountUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host.endsWith(SHOP_HOST_SUFFIX)) return null;
  const address = host.slice(0, -SHOP_HOST_SUFFIX.length);
  return SHOP_ADDRESS.test(address) ? address : null;
}

function parsePortalUrl(configured: string | undefined): URL {
  try {
    const url = new URL(configured?.trim() || DEFAULT_PORTAL_URL);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // A malformed setting must not take the partner links off the page.
  }
  return new URL(DEFAULT_PORTAL_URL);
}

export function partnerPortalLinks(
  configured: string | undefined,
  accountUrl: string | null,
): PartnerPortalLinks {
  const url = parsePortalUrl(configured);
  const base = `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  const shop =
    url.searchParams.get("from")?.trim() ||
    shopAddressFromAccountUrl(accountUrl);
  const query = shop ? `?from=${encodeURIComponent(shop)}` : "";
  return { join: `${base}/join${query}`, signIn: `${base}${query}` };
}
