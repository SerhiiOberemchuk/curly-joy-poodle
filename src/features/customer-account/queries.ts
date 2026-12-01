import "server-only";

import { cacheLife } from "next/cache";
import { z } from "zod";

import { crmRequest } from "@/lib/crm-client";

// The buyer account is a CRM product on the shop's own address
// (`{shop}.obriym.app/account`), not a page of this site. The CRM answers with
// its address only while the account would open, so the header never links a
// buyer to a closed one and the owner switches it on or off in the CRM with no
// site release.
//
// `businessUrl` is the account's "for business" section: a signed-in buyer asks
// the shop for wholesale access there and, once the shop opened it, steps into
// the partner cabinet. The CRM names it only while the shop shows that section
// to its buyers — the owner's own switch, off by default.
const httpsUrl = z.url({ protocol: /^https$/ }).nullable();
const capabilitiesSchema = z.object({
  data: z.object({
    // Optional: a CRM that predates the field simply means "no account".
    customerAccount: z
      .object({
        // Optional too: a CRM that predates the section has none to link.
        businessUrl: httpsUrl.optional(),
        url: httpsUrl,
      })
      .optional(),
  }),
});

export type CustomerAccount = {
  businessUrl: string | null;
  url: string | null;
};

const NO_ACCOUNT: CustomerAccount = { businessUrl: null, url: null };

/**
 * The buyer account's addresses, each null when the CRM does not offer it.
 * Cached for five minutes, so the header costs no CRM request per page view;
 * the header is on every page, so a shorter life would make static pages
 * regenerate every minute too.
 * An unreachable CRM or a malformed answer reads as "no account", never as a
 * link the site cannot vouch for. The failure is caught INSIDE the cached
 * scope: during prerender a rejected cached call surfaces even to a caller
 * that catches it, and the header lives in the root layout.
 */
export async function getCustomerAccount(): Promise<CustomerAccount> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3_600 });

  try {
    const parsed = capabilitiesSchema.safeParse(await crmRequest("/capabilities"));
    const account = parsed.success ? parsed.data.data.customerAccount : undefined;
    return account
      ? { businessUrl: account.businessUrl ?? null, url: account.url }
      : NO_ACCOUNT;
  } catch {
    return NO_ACCOUNT;
  }
}

/** The buyer account address, or null when the shop has none open. */
export async function getCustomerAccountUrl(): Promise<string | null> {
  return (await getCustomerAccount()).url;
}
