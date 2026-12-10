import { guideImages } from "@/lib/guideImages";
import type { Guide } from "@/lib/guides/types";

export const seasonalEventsGuide: Guide = {
  slug: "seasonal-events-calendar",
  title: "Seasonal Events Calendar",
  excerpt:
    "Fishing tournaments, beach festivals, and free waterfront concerts throughout the year.",
  category: "Guide",
  group: "visiting",
  image: guideImages.seasonalEvents.src,
  imageAlt: guideImages.seasonalEvents.alt,
  publishedAt: "2026-06-04",
  updatedAt: "2026-12-08",
  relatedSlugs: [
    "first-timers-guide-pompano-beach",
    "best-free-things-to-do",
    "parking-pier-access-tips",
  ],
  exploreLinks: [
    {
      label: "Fishing & Water Tours",
      href: "/excursions#fishing",
      description: "Charters, pier fishing, and reef runs timed around tournament season.",
    },
    {
      label: "Waterfront Dining",
      href: "/food#waterfront",
      description: "Pre- or post-event dinners with Intracoastal and ocean views.",
    },
    {
      label: "Vacation Rentals",
      href: "/homes#vacation-stays",
      description: "Book a stay around festival weekends and snowbird season.",
    },
  ],
  content: [
    {
      type: "section",
      heading: "Holiday Boat Parade: A local’s guide to Friday, December 11, 2026",
      paragraphs: [
        "There’s nothing quite like a Pompano holiday night on the Intracoastal. The boats dress up in strings of color, and half the fun is guessing what the next crew dreamed up. The parade starts at 6 p.m. on Friday, December 11. If you’re going with family or meeting friends, pick your viewing spot first, then work backward from where you’ll park.",
      ],
    },
    {
      type: "section",
      heading: "The traffic heads-up: Three bridges stay raised",
      paragraphs: [
        "The East Atlantic Boulevard, NE 14th Street, and East Hillsboro Boulevard bridges are scheduled to stay raised from 6:30 to 9:30 p.m. that evening. If your plans are across the Intracoastal, cross early or leave the drive until after the window. If you’re just heading to dinner, choosing somewhere on your side of the water may save you a long wait. See the [[U.S. Coast Guard notice, page 27|https://navcen.uscg.gov/sites/default/files/pdf/lnms/lnm07482026.pdf#page=27]].",
      ],
    },
    {
      type: "section",
      heading: "Where to park, and what not to count on",
      paragraphs: [
        "Want a spot by the water? The [[City is setting up bleachers at Alsdorf Park|https://cms.pompanobeachfl.gov/press-release/pompano-beach-holiday-boat-parade-celebrates-64-years-with-a-patriotic-salute-to-america-a-party-in-the-u-s-a-to-illuminate-the-intracoastal-waterway]] (2901 NE 14th Street). Come from the mainland and check posted parking signs. The pier garage is on the other side of the 14th Street bridge, which stays raised from 6:30 to 9:30 p.m.",
        "If you’re spending the evening near Fisher Family Pier, the paid Pier Parking Garage is at 3460 NE 3rd Street. The Oceanside lot and designated metered street spaces are other beach-area options. Arrive early and check posted signs and rates. The former Beach Parking Lot near Atlantic Boulevard and A1A is permanently closed. These are beach parking options, not designated parade-viewing lots.",
        "For a regular weekend pier visit, park free at City Hall (100 W Atlantic Boulevard) or the Old Town lot (NE 2nd Street and NE 2nd Avenue) and request the Fishing Village Shuttle through Ride Circuit. Check the [[City’s Circuit page|https://www.pompanobeachfl.gov/residents/pompano-circuit]] before relying on it Friday night: its regular schedule isn’t confirmation of parade-night routing. Our [[Parking & Pier Access Tips|/guides/parking-pier-access-tips]] has the details.",
        "Coming in from out of town? Make a weekend of it. Browse [[short-term vacation rentals in Pompano Beach|/homes#vacation-stays]] for a place to stay while you’re here.",
        "Rather skip the traffic? Make a night of it at home and watch the livestream. The [[City’s parade announcement|https://www.pompanobeachfl.gov/blog/a-party-in-the-u-s-a-lights-up-the-intracoastal]] has viewing and livestream details.",
      ],
    },
    {
      type: "section",
      heading: "How seasons shape Pompano Beach",
      paragraphs: [
        "Pompano Beach doesn't shut down when summer heat arrives — but the calendar absolutely changes who shares town with you. Snowbird season (roughly November through April) brings fuller restaurants, busier beach parking, and a steady drumbeat of fishing tournaments, holiday events, and waterfront gatherings. Summer thins crowds, drops some hotel rates, and shifts outdoor plans to mornings before afternoon storms.",
        "Understanding that rhythm helps you book smarter. A winter weekend without reservations is harder than the same trip in September. Conversely, summer visitors who accept 90-degree mornings and plan indoor backups often find excellent value and still swim in warm Atlantic water.",
        "Broward County-wide events — boat shows in Fort Lauderdale, art fairs, holiday parades — spill into Pompano traffic patterns even when the main stage is a few exits south on I-95.",
      ],
    },
    {
      type: "localTip",
      tip: {
        title: "Local tip: Check the city calendar twice",
        body: "Pompano Beach city events, pier festivals, and amphitheater shows post on municipal sites and social channels. Confirm dates annually — fishing tournaments and concert series shift year to year.",
      },
    },
    {
      type: "section",
      heading: "Winter and spring: peak energy on the coast",
      paragraphs: [
        "Fishing tournaments are woven into winter weekends — offshore derbies, pier contests, and charity rodeos draw anglers from across South Florida. Even if you don't compete, tournament Saturdays mean heavier boat traffic in the harbor and busier seafood restaurants after weigh-ins.",
        "Holiday windows — Thanksgiving through New Year's, spring break weeks — compress parking near the pier. If you're visiting then, read our [[Parking & Pier Access Tips|/guides/parking-pier-access-tips]] and book [[water excursions|/excursions#fishing]] early.",
        "Outdoor concerts and community festivals often land on cooler evenings January through March. Bring a light jacket — 65°F feels brisk on open waterfront after sunset when you're used to midday 78°F.",
      ],
    },
    {
      type: "section",
      heading: "Summer and fall: locals' shoulder season",
      paragraphs: [
        "June through September trades snowbirds for families and regional road-trippers. Afternoon thunderstorms are the main scheduling enemy — plan beach time 8 a.m.–1 p.m., keep a [[food|/food]] or museum backup for 3 p.m. squalls.",
        "Fall (October–November) can be the sweet spot: warm ocean, lighter traffic, and pre-holiday calm before Thanksgiving crowds return. Hotel and [[vacation rental|/homes#vacation-stays]] rates often dip between peak windows.",
        "Hurricane season officially runs June 1–November 30. Most years pass without a direct hit, but travel insurance and flexible cancellation matter if you're booking peak summer months.",
      ],
    },
    {
      type: "localTip",
      tip: {
        title: "Local tip: Restaurant reservations on tournament Saturdays",
        body: "Seafood houses near the harbor and pier fill with anglers celebrating catches. Book dinner before you leave for a morning charter — walk-in waits can exceed an hour on big event days.",
      },
    },
    {
      type: "section",
      heading: "Planning your trip around events",
      paragraphs: [
        "If you're attending a specific tournament or concert, stay walking distance to the pier or harbor when possible — rideshare surge and parking headaches multiply on event nights.",
        "Combine event days with our [[Best Free Things To Do|/guides/best-free-things-to-do]] list for filler: pier walks and park mornings cost nothing between ticketed activities.",
        "Relocators scouting neighborhoods during festival season see the city at its liveliest — but also at its most congested. Visit a quiet weekday too before deciding Old Pompano or beachside fits your daily tolerance for traffic.",
      ],
    },
    {
      type: "section",
      heading: "Monthly snapshot (typical patterns)",
      paragraphs: [
        "January–March: Peak snowbird density, fishing events, dry sunny weather. Highest restaurant demand.",
        "April–May: Warming water, some snowbirds depart, spring break overlap on select weeks.",
        "June–August: Hot, humid, afternoon storms, lower lodging prices in many properties.",
        "September–October: Hurricane watch season, fewer tourists, strong value if weather cooperates.",
        "November–December: Snowbirds return, holiday events ramp, parking tightens again around Christmas.",
      ],
    },
    {
      type: "section",
      heading: "Snowbird vs. local summer calendars",
      paragraphs: [
        "If you're renting January–March, expect every restaurant and pier access point to feel full — that's normal, not a one-off bad weekend.",
        "July locals enjoy emptier Tuesday beaches and occasional restaurant midweek specials aimed at residents, not tourists — follow city and chamber social channels for resident-focused listings.",
        "Easter and Thanksgiving bridge weekends behave like mini-snowbird peaks even in shoulder months — plan parking like winter if your trip overlaps.",
      ],
    },
  ],
  thingsToKnow: [
    {
      title: "Book excursions before restaurants",
      body: "Charter boats sell out on tournament weekends first. Dinner reservations are step two.",
    },
    {
      title: "Street closures happen",
      body: "Parades and festivals occasionally close A1A segments. Check traffic apps before you commit to a pier sunset plan.",
    },
    {
      title: "Event pricing is real",
      body: "Hotels and rentals spike during major fishing weekends and holidays — budget 20–40% above shoulder-week rates.",
    },
  ],
  relatedPlaces: [
    {
      name: "Pompano Beach Fishing Pier",
      href: "/excursions#fishing",
      description: "Center of many community fishing events and daily visitor life.",
    },
    {
      name: "Deep sea fishing charters",
      href: "/excursions#fishing",
      description: "Tournament season or casual half-day offshore trips.",
    },
    {
      name: "Waterfront dinner spots",
      href: "/food#waterfront",
      description: "Post-event meals with Intracoastal and ocean views.",
    },
  ],
  faq: [
    {
      question: "When is the busiest time in Pompano Beach?",
      answer:
        "Mid-January through March, plus major holiday weekends and large fishing tournaments. Expect full parking and dinner waits on those Saturdays.",
    },
    {
      question: "Are there free events on the beach?",
      answer:
        "Yes — community concerts, holiday gatherings, and pier festivals often include free admission components. Confirm each year's schedule on city channels.",
    },
    {
      question: "Is summer too hot to visit?",
      answer:
        "It's hot and humid, but mornings are swimmable and prices drop. Locals still beach before noon — visitors who adapt to the rhythm enjoy summer without crowds.",
    },
    {
      question: "Do I need tickets for fishing tournaments?",
      answer:
        "Spectating pier and weigh-in events is often free or low-cost; competing requires registration through the organizing body. Offshore charters are separate bookings.",
    },
  ],
};
