export const siteConfig = {
  name: "{{SITE_NAME}}",
  tagline: "{{SITE_TAGLINE}}",
  description: "{{SITE_DESCRIPTION}}",
  url: "https://example.com",
  email: "{{CONTACT_EMAIL}}",
  phone: "+1-XXX-XXX-XXXX",
  address: { street: "123 Main St", city: "Portland", state: "OR", zip: "97201", country: "United States" },
  shipping: { freeThreshold: 50, standardRate: 7.95, expeditedRate: 19.95, overnightRate: 34.95 },
  legal: { companyName: "{{SITE_NAME}} LLC", state: "Oregon", governingLaw: "State of Oregon, United States of America" },
};

export const categories = [
  { id: "featured", slug: "featured", name: "Featured", description: "Our top picks", image: "", subcategories: [] },
];

export const navLinks = [
  { label: "Shop", href: "/shop", mega: false },
  { label: "About", href: "/about", mega: false },
];
