/** A model slug with no registry entry shown as words, never as the raw slug: "transporter-kombi" -> "Transporter Kombi". Words of one or two letters and ones starting with a digit are upper-cased ("id-buzz" -> "ID Buzz", "t6-1" -> "T6 1"). */
export function displayName(slug: string): string {
  return slug.split("-").filter(Boolean).map((w) => (/^[a-z]?\d/.test(w) || w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(" ");
}
