/**
 * Per-page extras for six /used-vans pages that rank low in Search Console (90 days to 23 Dec 2026): a title and description where the page's top query wording was missing, and buyer questions taken
 * from each page's queries (including those still reported against the /vans URLs that now redirect here). Keyed by the page's path. No prices or finance wording here. Pure data.
 */
export interface MoneyPage {
  title?: string;
  description?: string;
  faqHeading: string;
  faq: readonly { q: string; a: string; link?: { href: string; label: string } }[];
}

const HERE = "appear near the top of this page. If none of them suits you, use the enquiry form on this page to say what you are looking for.";

/** Title and description only, for pages that have no extra buyer questions (round V2, 2026-12-27). */
export const META_OVERRIDES: Readonly<Record<string, { title: string; description: string }>> = {
  "/used-vans/renault/trafic-for-sale": {
    title: "Used Renault Trafic Vans for Sale UK | L1 & L2 | Vansales",
    description: "Used Renault Trafic vans for sale from verified UK dealers, with short and long wheelbase sizes, the dCi engines and the checks to make before buying.",
  },
  "/used-vans/renault/master-for-sale": {
    title: "Used Renault Master Vans for Sale UK | L1 to L4 | Vansales",
    description: "Used Renault Master vans for sale from verified UK dealers, with L1 to L4 load sizes, the 2.3 dCi engine and the checks to make before buying.",
  },
  "/used-vans/volkswagen/id-buzz-cargo-for-sale": {
    title: "Used VW ID. Buzz Cargo for Sale UK | Electric Van | Vansales",
    description: "Used VW ID. Buzz Cargo electric vans for sale from verified UK dealers, with a buying guide covering range, payload and battery health checks.",
  },
  "/used-vans/volkswagen/caddy-for-sale": {
    title: "Used Volkswagen Caddy for Sale | Cargo & Maxi | Vansales",
    description: "Find a used Volkswagen Caddy van from verified UK dealers, with load sizes for the standard and Maxi versions and what to check before you buy.",
  },
  "/used-vans/fiat/scudo-for-sale": {
    title: "Used Fiat Scudo for Sale UK | L1 & Maxi Vans | Vansales",
    description: "Used Fiat Scudo vans for sale from verified UK dealers, with load sizes, engine choices and the checks worth making before you buy.",
  },
  "/used-vans/ford/transit-for-sale": {
    title: "Used Ford Transit Vans for Sale UK | L2 to L4 | Vansales",
    description: "Browse used Ford Transit vans from verified UK dealers, with L2, L3 and L4 sizes and advice on checking the EcoBlue wet belt.",
  },
  "/used-vans/ford/transit-courier-for-sale": {
    title: "Used Ford Transit Courier Vans for Sale | 1.0 & 1.5",
    description: "Ford Courier van for sale from verified UK dealers. Compare each used Ford Transit Courier, including Limited models, on price, mileage and spec.",
  },
};

export const MONEY_PAGES: Readonly<Record<string, MoneyPage>> = {
  "/used-vans/body-type/luton-for-sale": {
    faqHeading: "Questions buyers ask",
    faq: [
      { q: "Where can I find Luton vans for sale?", a: `Used Luton box vans for sale on Vansales ${HERE}` },
      { q: "Is a Luton the same as a box van?", a: "A Luton is a type of box van. Its body has a section that extends over the cab, known as the Luton peak, which adds load space above the driver. A plain box van has a flat-fronted body behind the cab." },
      { q: "Can I drive a Luton on a car licence?", a: "A standard category B car licence covers a van with a maximum authorised mass of up to 3,500 kg. Many Lutons are rated at exactly that, but some are heavier, so check the weight plate. The box and any tail lift use up payload." },
      { q: "Can I get one with a tail lift?", a: "Yes, many have one. A tail lift makes heavy items easier to load but reduces payload. Ask the seller for the current LOLER thorough examination report and watch the lift work through a full cycle." },
      { q: "What should I check before buying a used one?", a: "Check the box roof and seams for leaks, the floor and body mountings for damage and corrosion, the rear springs and tyres for signs of overloading, and the MOT history and weight plate." },
    ],
  },
  "/used-vans/mercedes-benz/sprinter-for-sale": {
    title: "Used Mercedes-Benz Sprinter Vans for Sale UK | L1-L4",
    description: "Mercedes Sprinter vans for sale from verified UK dealers. Compare each Mercedes-Benz Sprinter van on price, mileage and spec, plus other Mercedes vans.",
    faqHeading: "Questions buyers ask",
    faq: [
      { q: "Where can I find a Mercedes Sprinter van for sale?", a: `Used Mercedes Sprinter vans for sale on Vansales ${HERE}` },
      { q: "What lengths does it come in?", a: "Panel vans come in four lengths, L1 to L4, and three roof heights. L1 is the short wheelbase van and is relatively rare in the UK, L2 is the medium wheelbase, L3 is the long wheelbase and L4 adds a longer rear overhang." },
      { q: "Can I drive one on a car licence?", a: "Most used examples sold in the UK are rated at 3,500 kg gross vehicle weight, which a category B car licence covers. Heavier versions exist, so check the weight plate on the van you are looking at." },
      { q: "Which generation is which?", a: "The second generation (W906) was sold from 2006 to 2018. The third generation (W907 and W910) arrived in 2018, with narrower headlights, an upright grille and the MBUX system, and added front wheel drive." },
      { q: "What should I check before buying a used one?", a: "Check the service history, including the digital service record, look for warning lights and DPF or AdBlue faults, and inspect the sills, wheel arches, sliding door runners and load floor for corrosion and damage." },
    ],
  },
  "/used-vans/volkswagen/transporter-for-sale": {
    title: "Used VW Transporter Vans for Sale UK | T5 to T6.1",
    description: "VW Transporter for sale from verified UK dealers, with crew cab and Kombi buying notes. Compare each used Volkswagen Transporter on price and mileage.",
    faqHeading: "Kombi and buying questions",
    faq: [
      { q: "What is a Kombi?", a: "A VW Kombi van is a version with a second row of seats and side windows, keeping a load area behind. It usually seats five or six, and in many versions the rear seats can be removed." },
      { q: "Is there a VW Transporter Kombi for sale?", a: "A VW Transporter Kombi for sale, including a T6 Kombi, can be listed as its own model, so check the separate Kombi page as well as the vans here.", link: { href: "/vans/volkswagen/transporter-kombi", label: "See Kombi vans for sale" } },
      { q: "Is a Kombi the same as a crew cab?", a: "Buyers often use crew cab, crew van and Kombi for the same job: two rows of seats with a load space behind. Check the seat count and whether a bulkhead is fitted on the van itself." },
      { q: "What is the difference between short and long wheelbase?", a: "On the T5 and T6 generations the short wheelbase is 3,000 mm with a load floor of about 2.57 m, and the long wheelbase is 3,400 mm with a load floor of about 2.98 m." },
      { q: "Can I get 4MOTION four wheel drive?", a: "Yes. It was offered on some higher output models. Check the advert and the badge, and ask for the service history of the four wheel drive system." },
      { q: "What should I check before buying a used one?", a: "Look for cambelt and water pump service records, smooth gear changes on DSG automatics, DPF warning lights, clutch and flywheel noise, and corrosion around the sills and sliding doors." },
    ],
  },
  // The stock-driven Kombi page (no editorial guide, so it was not moved under /used-vans). Its description is built in the route, because it carries the live stock count and price.
  "/vans/volkswagen/transporter-kombi": {
    title: "VW Transporter Kombi Vans for Sale UK | Crew Cab",
    faqHeading: "Questions buyers ask",
    faq: [
      { q: "Where can I find a VW Transporter Kombi for sale?", a: "Any VW Kombi for sale on Vansales appears on this page. If none suits you, the wider range includes other versions of the van.", link: { href: "/used-vans/volkswagen/transporter-for-sale", label: "See used VW Transporter for sale" } },
      { q: "Is a Kombi the same as a crew cab or crew van?", a: "Buyers use all three names, including Volkswagen crew cab van, for a van with a second row of seats and a load space behind. Check the seat count and bulkhead on the one you are looking at." },
      { q: "Can I get an automatic one?", a: "Yes. Automatic versions have the DSG gearbox. Check the advert, and on a test drive make sure the changes are smooth." },
      { q: "Is there a long wheelbase Kombi?", a: "Yes. On the T5 and T6 generations the short wheelbase is 3,000 mm and the long wheelbase is 3,400 mm. The longer one gives more load length behind the second row." },
      { q: "What is the difference between T5, T6 and T7?", a: "They are successive generations. The T6 arrived in 2015 and was updated as the T6.1 in 2019. The VW T7 Kombi is the newest, developed with Ford and related to the Transit Custom." },
    ],
  },
  "/used-vans/body-type/crew-van-for-sale": {
    faqHeading: "Crew cab van questions",
    faq: [
      { q: "Where can I find crew cab vans for sale?", a: `Any used crew cab vans listed on Vansales ${HERE}` },
      { q: "What is a crew cab van?", a: "A crew cab van, also called a crew van or double cab in van, has a second row of seats behind the front seats and a separate load space behind that." },
      { q: "How many seats does a crew cab van have?", a: "Usually five or six, depending on whether the front has one passenger seat or two. Check the number of seat belts on the van you are looking at." },
      { q: "Are there small crew cab vans?", a: "Yes. Some small vans, such as the Citroen Berlingo, are offered with a second row of seats. Their load space is shorter than on a medium van such as a Transit Custom or Transporter." },
      { q: "What should I check on a used crew cab van?", a: "Find out whether it left the factory as a crew van or was converted later. On a conversion, ask for the paperwork and check the rear seat mountings, belts, windows and bulkhead." },
    ],
  },
  "/used-vans/citroen/relay-for-sale": {
    title: "Used Citroen Relay Vans for Sale UK | Panel & Luton",
    description: "Citroen Relay for sale from verified UK dealers. Compare each used Citroen Relay van on price, mileage and spec, with notes on panel and Luton versions.",
    faqHeading: "Questions buyers ask",
    faq: [
      { q: "Where can I find a used Citroen Relay?", a: `Used ones listed on Vansales ${HERE}` },
      { q: "What sizes does it come in?", a: "Panel vans come in lengths L1 to L4 and roof heights H1 to H3. An L1H1 holds about 8 cubic metres, an L2H2 about 11.5, an L3H2 about 13 and an L4H3 about 17." },
      { q: "Can I get a Luton or tipper version?", a: "Yes. As well as panel vans, it is sold as a chassis cab with Luton, dropside and tipper bodies." },
      { q: "Can I drive one on a car licence?", a: "A category B car licence covers versions rated up to 3,500 kg, badged 30, 33 and 35. A 40 is heavier, so check the weight plate." },
      { q: "What should I check before buying a used one?", a: "Check for water getting into the engine bay from blocked scuttle drains, knocking from the front strut top mounts, clutch and gear engagement including reverse, AdBlue warnings and rear door alignment." },
    ],
  },
  "/used-vans/vauxhall/vivaro-for-sale": {
    title: "Used Vauxhall Vivaro Vans for Sale | L1, L2 & Crew Cab",
    description: "Used Vauxhall Vivaro vans for sale from verified UK dealers. Compare each Vauxhall Vivaro on price, mileage, length and spec, including crew cab notes.",
    faqHeading: "Questions buyers ask",
    faq: [
      { q: "Where can I find a used Vauxhall Vivaro?", a: `Used Vauxhall Vivaro vans for sale on Vansales ${HERE}` },
      { q: "What is the difference between the B and C generations?", a: "The B (2014 to 2019) shares its body with the Renault Trafic and uses 1.6 litre diesels. The C (2019 onwards) shares its platform with the Peugeot Expert, Citroen Dispatch and Toyota Proace." },
      { q: "What lengths does it come in?", a: "The B has L1 and L2 lengths with a standard or high roof. The C has two main lengths, about 4.96 m and 5.31 m, and no high roof." },
      { q: "Is there a crew cab version?", a: "Yes. The Doublecab version has a second row of seats and a bulkhead between the passengers and the load space." },
      { q: "What should I check on a second hand one?", a: "Start it from cold and listen for turbo and timing noise, check the clutch and gearbox, look for warning lights, inspect the sliding doors and load floor, and read the service and MOT history." },
    ],
  },
};
