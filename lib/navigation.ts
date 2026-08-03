export const siteTagline =
  "Pompano Beach, Florida • Smart Homes • Great Local Food • Real Value Living";

export const navLinks = [
  { href: "/homes", label: "Homes" },
  { href: "/food", label: "Food & Eats" },
  { href: "/excursions", label: "Excursions" },
  { href: "/businesses", label: "Businesses" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerLinks = [
  ...navLinks,
  { href: "/advertise", label: "Advertise With Us" },
] as const;

export const CONTENT_PLACEHOLDER =
  "Full reviews and details coming soon — we're adding local picks every week.";

export const CONTACT_EMAIL = "hello@affordablepompano.com";

export const ADVERTISE_EMAIL = CONTACT_EMAIL;

/** Honest copy for temporary mailto-based inquiry forms */
export const MAILTO_COMPLETION_HINT =
  "Your email application will open with your request prepared. Please press Send to complete your inquiry.";
