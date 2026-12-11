// All client-editable content lives here. Anything in [PLACEHOLDER] is unconfirmed.

export const business = {
  name: "Fig & Olive Kitchen",
  owners: "Mark and Tessa Baines",
  street: "Unit 7, The Cider Press Centre, Shinners Bridge",
  locality: "Dartington",
  region: "Devon",
  postcode: "TQ9 6TQ",
  email: "figandolivekitchen@gmail.com",
  instagram: "https://www.instagram.com/figandolivekitchendartington",
};

export const mapsQuery = encodeURIComponent(
  `${business.name}, ${business.street}, ${business.locality}, ${business.postcode}`,
);
export const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

// Paths under /public once photography arrives, e.g. "/photos/hero.jpg"
export const photos: { hero: string | null; about: string | null } = { hero: null, about: null };

export const hours: { days: string; time: string }[] = [
  { days: "Monday to Friday", time: "[PLACEHOLDER - CONFIRM OPENING HOURS]" },
  { days: "Saturday", time: "[PLACEHOLDER - CONFIRM OPENING HOURS]" },
  { days: "Sunday", time: "[PLACEHOLDER - CONFIRM OPENING HOURS]" },
];

// image: path under /public once photography arrives, e.g. "/menu/coffee.jpg"
export type MenuItem = { name: string; price: string };
export const menu: { id: string; title: string; blurb: string; image: string | null; items: MenuItem[] }[] = [
  {
    id: "coffee",
    title: "Coffee",
    blurb: "Barista coffee, made properly, to drink in or take away.",
    image: null,
    items: [],
  },
  {
    id: "breakfast",
    title: "Breakfast",
    blurb: "Daytime breakfasts to start the morning well.",
    image: null,
    items: [],
  },
  {
    id: "lunch",
    title: "Lunch",
    blurb: "Fresh, seasonal plates for a sit-down lunch.",
    image: null,
    items: [],
  },
  {
    id: "deli",
    title: "Deli & grab-and-go",
    blurb: "Fresh sandwiches and salads, ready when you are.",
    image: null,
    items: [],
  },
  {
    id: "cakes",
    title: "Cakes & tray-bakes",
    blurb: "Local cakes and tray-bakes to go with your coffee.",
    image: null,
    items: [],
  },
  {
    id: "tapas",
    title: "Tapas nights",
    blurb: "Small plates on selected evenings.",
    image: null,
    items: [],
  },
];

// url: null renders as a placeholder until the real profile link is supplied
export const reviewLinks: { name: string; url: string | null }[] = [
  { name: "Google Reviews", url: null },
  { name: "Facebook", url: null },
  { name: "Trustpilot", url: null },
];

export const events: { title: string; date: string; details: string }[] = [
  {
    title: "Tapas night",
    date: "[PLACEHOLDER - DATE AND TIME]",
    details: "[PLACEHOLDER - MENU, PRICE AND HOW TO BOOK]",
  },
];

// Only real reviews, quoted with permission. No star ratings or scores unless pulled live from the source.
export const reviews: { quote: string; author: string; source: string }[] = [
  { quote: "[PLACEHOLDER - REAL CUSTOMER REVIEW]", author: "[PLACEHOLDER - NAME]", source: "[PLACEHOLDER - SOURCE]" },
  { quote: "[PLACEHOLDER - REAL CUSTOMER REVIEW]", author: "[PLACEHOLDER - NAME]", source: "[PLACEHOLDER - SOURCE]" },
  { quote: "[PLACEHOLDER - REAL CUSTOMER REVIEW]", author: "[PLACEHOLDER - NAME]", source: "[PLACEHOLDER - SOURCE]" },
];

// Marquee ticker below the hero: offerings and location only, from the confirmed brief.
export const marquee = [
  "Barista coffee",
  "Breakfast",
  "Lunch",
  "Deli",
  "Local cakes",
  "Tapas nights",
  "The Cider Press Centre",
  "Dartington",
];
