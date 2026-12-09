import { guideImages } from "@/lib/guideImages";
import type { Guide } from "@/lib/guides/types";

export const parkingPierGuide: Guide = {
  slug: "parking-pier-access-tips",
  title: "Parking & Pier Access Tips",
  excerpt:
    "Where to park for free, best times to visit the pier, and how to avoid weekend crowds.",
  category: "Guide",
  group: "visiting",
  image: guideImages.parkingPierTips.src,
  imageAlt: guideImages.parkingPierTips.alt,
  publishedAt: "2026-06-07",
  updatedAt: "2026-12-08",
  relatedSlugs: [
    "first-timers-guide-pompano-beach",
    "best-free-things-to-do",
    "seasonal-events-calendar",
  ],
  exploreLinks: [
    {
      label: "Beach Activities",
      href: "/excursions#beach",
      description: "Parasailing, bike rentals, and shore-side fun near the pier.",
    },
    {
      label: "Seafood Near the Pier",
      href: "/food#seafood",
      description: "Dockside and pier-side restaurants after your walk.",
    },
    {
      label: "Weekend Stays",
      href: "/homes#vacation-stays",
      description: "Stay walking distance from the pier on busy weekends.",
    },
  ],
  content: [
    {
      type: "section",
      heading: "Why pier parking frustrates visitors (and locals)",
      paragraphs: [
        "The Pompano Beach Fishing Pier concentrates people, anglers, and sunset chasers into a narrow coastal strip with finite asphalt. On a perfect winter Saturday, circling lots feels like a theme park — not because the city hides spaces, but because everyone wants the same 9 a.m.–2 p.m. window.",
        "Parking isn't mysterious once you understand the pattern: arrive early, know your lot names, or stay within walking distance. Our [[First-Timer's Guide|/guides/first-timers-guide-pompano-beach]] covers broader trip planning; this article is the parking deep dive.",
      ],
    },
    {
      type: "section",
      heading: "Best times to visit the pier",
      paragraphs: [
        "Weekday mornings before 10 a.m. are the calmest for parking and pier walking. Weekends between 11 a.m. and 3 p.m. are the worst — combine beach families, tournament anglers, and lunch crowds.",
        "Sunrise visits reward early risers with open spaces and soft light. Sunset is popular for photos — arrive 45–60 minutes before golden hour if you need to park within two blocks.",
        "Event and tournament weekends (see [[Seasonal Events|/guides/seasonal-events-calendar]]) override normal patterns — treat those like holidays.",
      ],
    },
    {
      type: "localTip",
      tip: {
        title: "Local tip: Don't circle the closest lot forever",
        body: "Five minutes walking from a side street beats twenty minutes idling in the pier lot queue. Locals park once and walk in.",
      },
    },
    {
      type: "section",
      heading: "Where to look for parking",
      paragraphs: [
        "The former public Beach Parking Lot near Atlantic Boulevard and A1A closed permanently in November 2026. Nearby paid options include the Pier Garage, Oceanside lot, and designated street spaces. Check the [[City’s parking update|https://cms.pompanobeachfl.gov/press-release/beach-parking-lot-to-close-as-w-development-moves-forward]] and follow posted rates and restrictions.",
        "Some hotels and restaurants validate for patrons only — don't assume public access in private lots; tow trucks operate in season.",
        "Residential side streets off the main drag may have time limits or permit zones — read signs carefully to avoid tickets.",
      ],
    },
    {
      type: "section",
      heading: "Costs and payment quirks",
      paragraphs: [
        "Budget roughly $2–$4 per hour in prime zones spring 2026 — confirm on-site signage because rates adjust. Full-day beach trips add up; split costs by parking farther and walking.",
        "Mobile pay apps reduce fumbling at machines but need cell signal. Keep a card and small cash as backup.",
      ],
    },
    {
      type: "section",
      heading: "Free park-and-ride to Fisher Family Pier",
      paragraphs: [
        "Park free at City Hall (100 W Atlantic Boulevard) or at the Old Town lot (NE 2nd Street and NE 2nd Avenue), then request the free, on-demand Fishing Village Shuttle in the Ride Circuit app.",
        "Regular service runs 11 a.m.–10 p.m. Friday through Sunday and on holidays. Check the [[City’s Pompano Circuit page|https://www.pompanobeachfl.gov/residents/pompano-circuit]] for service updates, pickup details, and accessible rides.",
      ],
    },
    {
      type: "localTip",
      tip: {
        title: "Local tip: Rideshare drop-off",
        body: "Uber/Lyft to the pier works for sunset dinners when you don't want to hunt post-meal. Surge pricing hits tournament Saturdays — budget accordingly.",
      },
    },
    {
      type: "section",
      heading: "Pier access basics",
      paragraphs: [
        "The fishing pier has rules separate from beach access — fishing may require licenses; walking sections may have different hours than beach parks. Read posted signs at the entrance each visit.",
        "Wear shoes with grip — pier planks can be slick with salt spray. Midday sun on metal rails is hotter than it looks.",
        "After your pier time, [[seafood restaurants|/food#seafood]] along the district reward you without another parking search if you stay on foot.",
      ],
    },
    {
      type: "section",
      heading: "Staying walking distance",
      paragraphs: [
        "Vacation rentals and hotels within a half-mile eliminate daily parking math — compare weekly lodging on our [[Vacation Stays|/homes#vacation-stays]] tab against cumulative parking fees for your dates.",
        "Snowbirds in month-long stays often find one walkable rental beats fighting for spaces every morning.",
      ],
    },
    {
      type: "section",
      heading: "Accessibility and mobility notes",
      paragraphs: [
        "Pier approaches include ramps and paved paths in main access areas, but sand transitions challenge wheelchairs and strollers. Plan drop-offs closer to paved sections if mobility is limited.",
        "Beach wheelchairs may be available through city programs seasonally — call ahead rather than assuming day-of availability.",
        "Older visitors often prefer morning pier walks before heat and afternoon storms — parking is easier and benches less crowded.",
      ],
    },
    {
      type: "localTip",
      tip: {
        title: "Local tip: Photo permits for commercial shoots",
        body: "Casual phone photos are fine; tripods blocking pier traffic draw attention from staff. Commercial crews need permits — don't set up a full video rig in the main walkway.",
      },
    },
  ],
  thingsToKnow: [
    {
      title: "Tow zones are enforced",
      body: "Illegal parking in private lots or fire lanes costs more than any meter would have.",
    },
    {
      title: "Beach wheels and coolers",
      body: "Long walks from distant parking favor collapsible carts — worth the trunk space.",
    },
    {
      title: "Disabled parking",
      body: "Valid placards must display per Florida law. Abuse is ticketed aggressively in tourist zones.",
    },
  ],
  relatedPlaces: [
    {
      name: "Pier fishing & charters",
      href: "/excursions#fishing",
      description: "Rod rentals on the pier or half-day offshore trips.",
    },
    {
      name: "The Pier House Kitchen",
      href: "/food#seafood",
      description: "Casual seafood within sight of the pier.",
    },
    {
      name: "Beach bike rentals",
      href: "/excursions#beach",
      description: "Cover more shoreline after you park once.",
    },
  ],
  faq: [
    {
      question: "Is there free parking at Pompano Beach pier?",
      answer:
        "The lots right by the pier are generally paid. During regular Friday–Sunday and holiday shuttle hours, park free at City Hall or the Old Town lot and ride the Fishing Village Shuttle to the pier.",
    },
    {
      question: "What time should I arrive for easy parking?",
      answer:
        "Before 10 a.m. on weekends, or weekday mornings year-round. Sunset requires arriving well before golden hour in peak season.",
    },
    {
      question: "Can I park overnight near the beach?",
      answer:
        "Most public beach zones restrict overnight parking. Check signage — RV and overnight beach camping aren't typical here.",
    },
    {
      question: "Where do locals park?",
      answer:
        "Locals know side-street patterns, arrive early, or live close enough to walk. They avoid circling the pier lot repeatedly.",
    },
  ],
};
