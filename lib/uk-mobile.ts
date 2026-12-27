/** UK mobile numbers in the shapes the Dealski lead service accepts (07…, 447…, +447…). The service strips spaces only, so brackets, dashes and "+44 (0)" are removed here first. */
export const MOBILE_ERROR = "Please enter a UK mobile number, for example 07700 900123.";

export const cleanPhone = (raw: unknown): string => String(raw ?? "").replace(/[\s().-]/g, "").replace(/^(\+?44)0/, "$1");

export function ukMobile(raw: unknown): string | null {
  const n = cleanPhone(raw);
  return /^(07\d{9}|\+?447\d{9})$/.test(n) ? n : null;
}
