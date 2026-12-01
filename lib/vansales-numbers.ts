/**
 * Vansales' own contact numbers. A plain module (NOT a "use client" file): server components import these too, and a constant imported from a client module arrives in a server component as a client
 * reference, not a string (calling .replace on it throws and the page answers 500).
 */
/** WhatsApp (Meta Cloud API number): buyers on a vansales advert message this one (quoting VS-{advert id}) instead of the dealer. */
export const VANSALES_CONTACT_NUMBER = "+447463580222";
/** The Twilio number: calls are forwarded to the dealer through it, and texts to it land on the lead. */
export const VANSALES_SMS_NUMBER = "+447366906777";
