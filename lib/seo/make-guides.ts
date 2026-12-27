/**
 * Make-specific buying guides for the /vans/{make}-vans-for-sale pages, added where the page is thin (Vauxhall and Mercedes-Benz, 2026-12). Plain, factual copy: no stock figures (the page shows the live ones) and no claims
 * that depend on a particular van. Add a make here and its page renders the guide; a make with no entry renders exactly as before.
 */
export interface MakeGuide {
  /** Heading for the "which model" section is built from the make name; these are the paragraphs under it. */
  intro: string[];
  /** One entry per model: the model slug (links to its page when published) and what it is for. */
  models: { slug: string; name: string; text: string }[];
  /** "What to check" list. */
  checks: string[];
  faqs: { q: string; a: string }[];
}

export const MAKE_GUIDES: Record<string, MakeGuide> = {
  vauxhall: {
    intro: [
      "Vauxhall sells vans in every size a small business is likely to need, from the compact Combo to the large Movano, and most of the used stock comes from three models. Knowing which is which makes a shortlist quicker.",
      "Vauxhall vans share their underpinnings with other manufacturers, which helps when you come to buy: parts and servicing knowledge are widely available, and you can compare a Vauxhall against its badge-engineered twins on price before you commit.",
    ],
    models: [
      { slug: "vivaro", name: "Vivaro", text: "The mid-size van and the usual starting point. It suits tradespeople who need a proper load area and a comfortable cab, and it comes as a panel van, a crew van and a minibus-style combi. Check which generation you are looking at, because the older and newer Vivaro are different vans underneath." },
      { slug: "movano", name: "Movano", text: "The large van, for heavy payloads and long load lengths. You will find it as a panel van, a Luton, a tipper and a chassis cab, so it is the one to look at for body conversions. Confirm the weight rating and payload on the exact van, because they vary widely between versions." },
      { slug: "combo", name: "Combo", text: "The compact van, easy to park and cheap to run, aimed at couriers and tradespeople who carry light loads around town. Look at the load length and payload against what you actually carry before assuming it is big enough." },
    ],
    checks: [
      "Service history. A van that works for a living should have a full record, with the timing belt or chain and the brakes done on schedule.",
      "Diesel particulate filter and AdBlue. On later diesels, ask about warning lights and any regeneration problems, and check that the AdBlue system works.",
      "Load area. Look at the floor, the bulkhead and the rear door seals for the dents and wear that come with heavy use.",
      "Sliding doors and tailgate. Open and close each one and check that it latches cleanly.",
      "Payload and weight rating. Read the plate on the van, not the brochure, and make sure it covers what you carry.",
      "MOT history. It is free online and shows past failures, advisories and recorded mileage.",
      "VAT status. Many vans are sold ex-VAT, which changes what you actually pay.",
    ],
    faqs: [
      { q: "Which Vauxhall van is best for a tradesperson?", a: "The Vivaro is the usual choice: it carries a full set of tools and materials and is still easy to drive. Step up to the Movano for heavy loads or a specialist body, and down to the Combo if you carry little and spend most of your day in town." },
      { q: "Are used Vauxhall vans reliable?", a: "Condition and servicing matter more than the badge. A van with a full service history and a clean MOT record is a far safer buy than a cheaper one with gaps, whatever the make." },
      { q: "Do Vauxhall vans have electric versions?", a: "Yes. Vauxhall has offered electric versions of the Vivaro and Movano, and they suit predictable daily routes and low-emission zones. Check the real-world range with a load on board against your longest day." },
      { q: "How do I check a used Vauxhall van's history?", a: "Run a vehicle history check from the registration to rule out outstanding finance, theft and write-offs. Vans that have had the check carry an HPI badge on Vansales.com, and the MOT history is free to read online." },
      { q: "Is the price on a Vauxhall van advert plus VAT?", a: "It depends on the van. Adverts show the VAT status beside the price where it is known. If there is no VAT label, ask the seller before you buy." },
    ],
  },
  "mercedes-benz": {
    intro: [
      "Mercedes vans have a reputation for strong build quality and for holding their value, and they cost more to buy than most rivals as a result. Used prices vary a lot with age, mileage and specification, so it pays to compare several vans before you decide.",
      "The range runs from the compact Citan through the mid-size Vito to the large Sprinter, with electric versions of all three. Each has a clear job, and picking the right one matters more than picking the right year.",
    ],
    models: [
      { slug: "sprinter", name: "Sprinter", text: "The large van and the best-known Mercedes-Benz van. It is sold as a panel van, a Luton, a tipper, a chassis cab and a minibus, in several lengths and roof heights, so it covers everything from parcel delivery to specialist bodies. Check the gross weight and payload on the exact van." },
      { slug: "vito", name: "Vito", text: "The mid-size van, for tradespeople who want a refined cab and a van that is comfortable over long days. It is available as a panel van and a crew van, and it is the closest Mercedes-Benz van to a car to drive." },
      { slug: "citan", name: "Citan", text: "The compact van, for couriers and small businesses that need a manageable footprint and low running costs. Check the load length and payload against your usual loads before you buy." },
    ],
    checks: [
      "Service history. Look for a full record from a dealer or a specialist, with each service on schedule.",
      "Rust. On older vans, look at the sills, the wheel arches and the door bottoms, and underneath where you can.",
      "Diesel particulate filter and AdBlue. Ask about warning lights and regeneration, and check that the AdBlue system works on later vans.",
      "Load area. Check the floor, the bulkhead and the rear doors for damage from heavy use.",
      "Tyres and brakes. Uneven tyre wear can point to alignment problems or hard use.",
      "Payload and weight rating. Read the plate on the van and make sure it covers what you carry.",
      "VAT status. Many vans are sold ex-VAT, which changes what you actually pay.",
    ],
    faqs: [
      { q: "Which Mercedes-Benz van should I choose?", a: "Match the van to the load. The Sprinter is for large loads and specialist bodies, the Vito for a mid-size van with a comfortable cab, and the Citan for compact, low-cost work in town." },
      { q: "Do Mercedes-Benz vans hold their value?", a: "They tend to hold their value better than many rivals, which is why used prices can be higher. Mileage, condition and service history still decide what a particular van is worth." },
      { q: "Are there electric Mercedes-Benz vans?", a: "Yes. Mercedes-Benz sells electric versions of the Citan, Vito and Sprinter. They suit regular routes and low-emission zones, but check the real-world range with a load on board." },
      { q: "How do I check a used Mercedes-Benz van's history?", a: "Run a vehicle history check from the registration to rule out outstanding finance, theft and write-offs. Vans that have had the check carry an HPI badge on Vansales.com, and the MOT history is free to read online." },
      { q: "Is the price on a Mercedes-Benz van advert plus VAT?", a: "It depends on the van. Adverts show the VAT status beside the price where it is known. If there is no VAT label, ask the seller before you buy." },
    ],
  },
};
