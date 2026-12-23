// All client-editable content lives here. Anything in [PLACEHOLDER] is unconfirmed.

export const business = {
  name: "Fig & Olive Kitchen",
  street: "The Cider Press Centre, Shinners Bridge",
  locality: "Dartington",
  region: "Devon",
  postcode: "TQ9 6TQ",
  email: "figandolivekitchendartington@gmail.com",
  instagram: "https://www.instagram.com/figandolivekitchendartington",
  facebook: "https://www.facebook.com/p/Fig-Olive-Kitchen-Dartington-61596116205806/",
};

export const mapsQuery = encodeURIComponent(
  `${business.name}, ${business.street}, ${business.locality}, ${business.postcode}`,
);
export const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

// Paths under /public
export const photos: { hero: string | null; about: string | null } = {
  hero: "/img/img10.jpeg",
  about: "/img/owners.jpeg",
};

// Poster cards framing the hero (app/scatter-cards.tsx). [PLACEHOLDER] café photos until the real posters arrive:
// drop them in public/img/posters/ and change each src. Positions are % of the band; width is vw on desktop
// (x1.7 below 1024px). Layout rule: two columns per side inside the outer 27% (left/right 3 and 16, width 10), so
// cards never touch each other or the text column (30%-70%), and no negative offsets, so nothing is cut off.
// Cards in one column share a parallaxSpeed so they drift together. mobile: also shown below 1024px.
export type PosterCard = {
  src: string;
  alt?: string; // decorative by default
  width: number;
  aspectRatio: string;
  position: { top?: number; left?: number; right?: number; bottom?: number };
  rotate: number;
  parallaxSpeed: number;
  zIndex: number;
  mobile?: boolean;
};
export const posters: PosterCard[] = [
  // Original overlapping scatter; the top-row cards start just below the header (top >= 3) so none is cut by it.
  { src: "/img/img10.jpeg", width: 15, aspectRatio: "3/4", position: { top: 3, left: -3 }, rotate: -8, parallaxSpeed: 1.2, zIndex: 1, mobile: true },
  { src: "/img/halloumi-toast.jpeg", width: 13, aspectRatio: "3/4", position: { top: 30, left: 3 }, rotate: 6, parallaxSpeed: -0.8, zIndex: 2 },
  { src: "/img/cafe-counter.jpeg", width: 10, aspectRatio: "3/4", position: { top: 8, left: 17 }, rotate: 4, parallaxSpeed: 0.6, zIndex: 1 },
  { src: "/img/img12.jpeg", width: 14, aspectRatio: "3/4", position: { bottom: -4, left: 2 }, rotate: -5, parallaxSpeed: 0.9, zIndex: 1, mobile: true },
  { src: "/img/im4.jpeg", width: 11, aspectRatio: "1/1", position: { bottom: 10, left: 12 }, rotate: 9, parallaxSpeed: -0.5, zIndex: 2 }, // hidden on phones: it sat on the buttons
  { src: "/img/halloumi-window.jpeg", width: 14, aspectRatio: "3/4", position: { top: 3, right: 4 }, rotate: 7, parallaxSpeed: -1, zIndex: 1, mobile: true },
  { src: "/img/img5.jpeg", width: 10, aspectRatio: "1/1", position: { top: 18, right: 18 }, rotate: -6, parallaxSpeed: 0.7, zIndex: 2 },
  { src: "/img/img7.jpeg", width: 15, aspectRatio: "3/4", position: { top: 38, right: -4 }, rotate: -11, parallaxSpeed: 1.1, zIndex: 1 },
  { src: "/img/img3.jpeg", width: 13, aspectRatio: "4/5", position: { bottom: -6, right: 6 }, rotate: 11, parallaxSpeed: -0.7, zIndex: 2, mobile: true },
  { src: "/img/img13.jpeg", width: 9, aspectRatio: "3/4", position: { bottom: 12, right: 20 }, rotate: -3, parallaxSpeed: 0.4, zIndex: 1 },
];

const open = "8:30am – 4:00pm";
export const hours: { days: string; time: string }[] = [
  { days: "Monday", time: open },
  { days: "Tuesday", time: "Closed" },
  { days: "Wednesday", time: open },
  { days: "Thursday", time: open },
  { days: "Friday", time: open },
  { days: "Saturday", time: open },
  { days: "Sunday", time: open },
];
// Same hours for search engines (schema.org); keep in step with `hours` above.
export const openingHoursSpecification = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  opens: "08:30",
  closes: "16:00",
};

// image: path under /public
export type MenuItem = { name: string; price: string };
export const menu: { id: string; title: string; blurb: string; image: string | null; items: MenuItem[] }[] = [
  {
    id: "coffee",
    title: "Coffee",
    blurb: "Barista coffee, made properly, to drink in or take away.",
    image: "/img/img14.jpeg",
    items: [],
  },
  {
    id: "breakfast",
    title: "Breakfast",
    blurb: "Daytime breakfasts to start the morning well.",
    image: "/img/img2.jpeg",
    items: [],
  },
  {
    id: "lunch",
    title: "Lunch",
    blurb: "Fresh, seasonal plates for a sit-down lunch.",
    image: "/img/img12.jpeg",
    items: [],
  },
  {
    id: "cakes",
    title: "Cakes & tray-bakes",
    blurb: "Local cakes and tray-bakes to go with your coffee.",
    image: "/img/im4.jpeg",
    items: [],
  },
  {
    id: "themed-nights",
    title: "Themed nights",
    blurb: "Special menus on selected evenings.",
    image: "/img/img8.jpeg",
    items: [],
  },
];

// url: null renders as a placeholder until the real profile link is supplied
export const reviewLinks: { name: string; url: string | null }[] = [
  { name: "Google Reviews", url: "https://maps.app.goo.gl/2kKxNL7x28QFYhuZ9" },
  { name: "Facebook", url: business.facebook },
  { name: "TripAdvisor", url: "https://www.tripadvisor.co.uk/Restaurant_Review-g735763-d34862873-Reviews-Fig_Olive_Kitchen-Dartington_Totnes_Devon_England.html" },
];

export const events: { title: string; date: string; details: string }[] = [
  {
    title: "Coming soon!",
    date: "", // date and time; left empty until confirmed
    details: "", // menu, price and how to book; left empty until confirmed
  },
];

// Only real reviews, quoted with permission. No star ratings or scores unless pulled live from the source.
export const reviews: { quote: string; author: string; source: string }[] = [
  { quote: "Tasty food, cracking coffee and a great atmosphere. Would highly recommend!", author: "Samuel Jacob", source: "Google" },
  {
    quote:
      "Jon & I had a wonderful experience. The breakfast was absolutely superb, beautifully cooked and thoroughly enjoyable. The staff were so friendly, welcoming and attentive, making us feel right at home. Nothing was too much trouble, and the whole experience was lovely from start to finish. A fantastic place that I would happily recommend. We will definitely be back.",
    author: "Caroline Squires",
    source: "Google",
  },
  {
    quote: "Friendly staff, the food was really yummy :) loads of vegetarian options too. Really nice and cosy, I had a very comfy bench!",
    author: "Josie Baker",
    source: "Google",
  },
];

// Marquee ticker below the hero: offerings and location only, from the confirmed brief.
export const marquee = [
  "Barista coffee",
  "Breakfast",
  "Lunch",
  "Local cakes",
  "Themed nights",
  "The Cider Press Centre",
  "Dartington",
];
