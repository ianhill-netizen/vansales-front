/** No links between Ian's own sites (2026-12-25). Dealski app links (app.dealski.co.uk) are not promotion and stay. */
const SISTER_SITE = /^(?:https?:)?\/\/(?:www\.)?(?:stock\.)?(?:swissvans\.com|contracthire\.tv|dealski\.co\.uk|autosecuretechnologies\.com)(?![\w.-])/i;

export const isSisterSite = (url: string): boolean => SISTER_SITE.test(url.trim());
