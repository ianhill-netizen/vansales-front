/**
 * Extra buyer information for /used-vans/body-type/dropside-for-sale, shown under the listings and the backend guide: figures by base van, and questions taken from the page's Search Console
 * queries (25 Sep - 23 Dec 2026). The backend guide already covers what a dropside is, single vs double cab and the used checklist in full. No prices or finance wording here.
 * Figures are approximate published ones (maker pages and brochures, converter and hire/lease listings, December 2026) for 3.5 tonne vans.
 */
export const DROPSIDE_BASE_VANS: readonly { van: string; bed: string; payload: string }[] = [
  { van: "Ford Transit", bed: "About 2.85 m to 5.2 m", payload: "About 1,000 kg to 1,400 kg" },
  { van: "Mercedes-Benz Sprinter (L3)", bed: "About 4.1 m single cab, 3.4 m crew cab", payload: "About 1,200 kg to 1,500 kg" },
  { van: "Iveco Daily (35S)", bed: "About 2.9 m to 4.6 m", payload: "About 1,000 kg to 1,100 kg for crew cabs" },
  { van: "Renault Master", bed: "Up to about 4.3 m", payload: "Up to about 1,400 kg" },
  { van: "Peugeot Boxer", bed: "Two or three body lengths", payload: "About 1,475 kg single cab, 1,290 kg double cab" },
];

export const DROPSIDE_FAQ: readonly { q: string; a: string }[] = [
  { q: "What is a dropside van?", a: "A dropside (also written drop side) van has a cab and an open flat load bed with hinged sides and tailboard that fold down, so it can be loaded from three sides, including by forklift." },
  { q: "What should I check on a second hand dropside van?", a: "Look at the chassis rails and body mountings for cracks and corrosion, work every side, latch and corner pillar, check the floor for rot, and check the rear springs and tyres for signs of overloading. Read the MOT history and weight plate." },
  { q: "Can I get a crew cab dropside van?", a: "Yes. Crew cab (double cab) dropsides carry a larger crew, usually six or seven people. The second row of seats shortens the load bed and reduces payload compared with a single cab." },
  { q: "Is a dropside van the same as a dropside truck or pickup?", a: "Dropside van and dropside truck are often used for the same thing: a chassis cab with a fold-down-side body. A pickup is a smaller vehicle with a fixed load tub, although some are converted with dropside bodies." },
  { q: "What is the difference between a dropside and a tipper?", a: "A tipper has a hydraulic ram that raises the bed to empty loose loads. A standard dropside has a fixed bed, which saves weight. A dropside tipper has both fold-down sides and a tipping bed." },
  { q: "Can a dropside van have a tail lift or a crane?", a: "Yes, many are fitted with one. Either adds weight and so reduces payload. Ask the seller for the current LOLER thorough examination report for the lifting equipment." },
  { q: "Where can I find used dropside vans for sale?", a: "Any used dropside van for sale on Vansales appears near the top of this page. If there is not one that suits you, use the enquiry form on this page to say what you are looking for." },
];
