/** Home page FAQ: one source for the visible Q&A and the FAQPage JSON-LD, so the markup always matches what is on the page. Plain text only. */
export const HOME_FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "Is Vansales.com a dealer?",
    a: "No. Vansales.com is a marketplace. The vans are listed by UK dealers and private sellers, and your enquiry goes straight to the seller, so the price and the sale are between you and them.",
  },
  {
    q: "Are the vans HPI checked?",
    a: "Vans that have been HPI checked carry an HPI badge. Not every van has been checked, so look for the badge on the advert and ask the seller if you are unsure.",
  },
  {
    q: "Can private sellers list for free?",
    a: "Yes. Private sellers list free in about five minutes. Enquiries come straight to you, and we never share your number.",
  },
  {
    q: "Are prices plus VAT?",
    a: "It depends on the van. Adverts show the VAT status on the price where the seller has given it: a price labelled as including VAT has VAT in it. If an advert shows no VAT label, ask the seller before you buy.",
  },
  {
    q: "Can I search vans near me?",
    a: "Yes. Enter your postcode or use the near-me option to see vans closest to you first, or open the map and drag it around to see what is nearby. You can also set a search radius.",
  },
  {
    q: "What does HPI-checked mean?",
    a: "An HPI check is a vehicle history report run from the registration. It shows whether a van has outstanding finance, has been recorded as stolen or written off, has changed registration number or colour, or has a mileage history that does not add up. Vans that have had the check carry an HPI badge.",
  },
  {
    q: "How do I buy a van from Vansales.com?",
    a: "Search by make, body type or postcode, open an advert and send an enquiry. It goes straight to the seller, who arranges the viewing, the test drive and the sale. Vansales.com does not sit between you and the seller.",
  },
  {
    q: "How do dealers get their stock on Vansales.com?",
    a: "Send the stock feed you already produce, from AutoTrader, eBay Motors, Pinewood, Dragon2000, Click Dealer, GForces or a CSV, and your vans appear on your own dealer page. There is no re-keying.",
  },
  {
    q: "What should I check before buying a used van?",
    a: "Check the V5C logbook, run a history check, read the MOT history online, ask for the service record, inspect the load area and take a test drive. Also confirm whether the price includes VAT.",
  },
  {
    q: "Are electric vans cheaper to run?",
    a: "Usually, on predictable daily routes, because electricity costs less per mile than diesel, and electric vans meet the ULEZ standard, so there is no ULEZ charge to pay. Check the real-world range with a load on board against your longest day before you buy.",
  },
];

export function homeFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
