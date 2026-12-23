import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Geist, Patrick_Hand } from "next/font/google";
import { business, directionsUrl, hours } from "./content";
import { SmoothScroll } from "./motion";
import { BreakAt } from "./break-at";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const heading = Fraunces({ variable: "--font-heading", subsets: ["latin"], axes: ["SOFT", "opsz"] });
const sublabel = Patrick_Hand({
  variable: "--font-sublabel",
  weight: "400",
  subsets: ["latin"],
  fallback: ["Segoe Print", "cursive"],
});

const description =
  "Independent café at The Cider Press Centre, Dartington, near Totnes. Barista coffee, breakfast, lunch, local cakes and themed nights.";

export const metadata: Metadata = {
  // shortcut: no metadataBase until the live domain is confirmed, so canonical/og:url stay relative; set it then.
  title: {
    default: "Fig & Olive Kitchen | Café at The Cider Press Centre, Dartington",
    template: "%s | Fig & Olive Kitchen, Dartington",
  },
  description,
  keywords: ["café Dartington", "Cider Press Centre café", "coffee Totnes", "themed nights Dartington", "South Devon café"],
  openGraph: {
    title: "Fig & Olive Kitchen, Dartington",
    description,
    type: "website",
    locale: "en_GB",
    siteName: business.name,
  },
};

const motionBootstrap = `if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  var root = document.documentElement;
  root.dataset.motion = "";
  window.motionFailsafe = setTimeout(function () { delete root.dataset.motion; }, 4000);
}`;

const nav = [
  ["Menu", "/#menu"],
  ["About", "/#about"],
  ["Themed nights", "/#themed-nights"],
  ["Reviews", "/#reviews"],
  ["Visit", "/#visit"],
];

function FooterLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="font-label text-sm uppercase tracking-[0.14em] text-muted">{children}</h2>;
}

// Logo lockup in live text; every measurement is in em, so className's font size scales the whole mark.
function Brand({ className }: { className: string }) {
  return (
    <Link
      href="/"
      className={`inline-block font-display leading-[0.95] tracking-[-0.02em] ${className}`} // colour inherits: ink in the header, light in the footer
    >
      fig &amp;
      <br />
      olive
      <span className="mt-[0.5em] ml-[0.3em] block font-label text-[0.35em] leading-none tracking-[0.12em] uppercase">
        kitchen
      </span>
    </Link>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script below adds data-motion before React hydrates
    <html
      lang="en-GB"
      className={`${body.variable} ${heading.variable} ${sublabel.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Hide animated elements before first paint only when motion will run. Failsafe: if
            app/motion.tsx hasn't started within 4s (slow or failed JS), show everything as normal. */}
        <script dangerouslySetInnerHTML={{ __html: motionBootstrap }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only rounded-md bg-ink px-4 py-3 font-display text-bg focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to content
        </a>
        <header className="nav-art border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
            <Brand className="text-3xl" />
            <nav aria-label="Main" className="flex w-full flex-wrap justify-between gap-x-3 sm:w-auto sm:gap-x-8">
              {nav.map(([label, href]) => (
                <a key={href} href={href} className="link-draw py-3 font-display text-[13px] uppercase [--draw:2px] sm:text-base">
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main id="main" className="flex-1">{children}</main>
        <SmoothScroll />

        <footer className="relative overflow-hidden border-t border-border bg-bg text-ink">
          {/* Line art only in the outer margins on wide screens, fading out before it reaches the text */}
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-[url(/img/footer.jpeg)] bg-cover bg-center opacity-60 [mask-image:linear-gradient(to_right,black,transparent_14%,transparent_86%,black)] 2xl:block"
          />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr] lg:gap-10">
              <div>
                <Brand className="text-5xl" />
                <p className="mt-5 max-w-64 text-sm leading-relaxed text-muted">
                  Coffee, fresh food and delicious freshly baked cakes at The Cider Press Centre.
                </p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener"
                  aria-label="Get directions on Google Maps (opens in a new tab)"
                  className="mt-6 inline-block rounded-lg border border-ink px-5 py-2.5 font-display text-sm transition-colors duration-500 hover:bg-ink hover:text-bg"
                >
                  Get directions
                </a>
              </div>
              <div>
                <FooterLabel>Opening hours</FooterLabel>
                <dl className="mt-4 grid max-w-60 grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
                  {hours.map((h) => (
                    <div key={h.days} className="contents">
                      <dt>{h.days}</dt>
                      <dd className={`text-right tabular-nums text-muted ${h.time === "Closed" ? "italic" : ""}`}>{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="text-sm">
                <FooterLabel>Find us</FooterLabel>
                <address className="mt-4 not-italic leading-relaxed text-muted">
                  {business.street}
                  <br />
                  {business.locality}, {business.postcode}
                </address>
                <ul className="mt-4 space-y-0.5">
                  <li>
                    <a href={`mailto:${business.email}`} className="link-draw inline-block max-w-full py-1 break-words">
                      <BreakAt text={business.email} />
                    </a>
                  </li>
                  <li>
                    <a href={business.instagram} aria-label="Instagram (opens in a new tab)" className="link-draw inline-block py-1" rel="noopener" target="_blank">
                      Instagram
                    </a>
                    <span aria-hidden className="mx-2 text-border">/</span>
                    <a href={business.facebook} aria-label="Facebook (opens in a new tab)" className="link-draw inline-block py-1" rel="noopener" target="_blank">
                      Facebook
                    </a>
                  </li>
                </ul>
              </div>
              <nav aria-label="Legal" className="text-sm">
                <FooterLabel>The small print</FooterLabel>
                <ul className="mt-3 space-y-0.5">
                  <li><Link href="/legal#privacy" className="link-draw inline-block py-1">Privacy policy</Link></li>
                  <li><Link href="/legal#terms" className="link-draw inline-block py-1">Terms &amp; conditions</Link></li>
                  <li><Link href="/legal#cookies" className="link-draw inline-block py-1">Cookie notice</Link></li>
                </ul>
              </nav>
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>&copy; {business.name}, Dartington</p>
              <a href="#main" className="link-draw w-fit py-1">Back to top</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
