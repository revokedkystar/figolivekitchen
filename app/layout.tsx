import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Geist, Patrick_Hand } from "next/font/google";
import { business } from "./content";
import { SmoothScroll } from "./motion";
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

// Logo lockup in live text; every measurement is in em, so className's font size scales the whole mark.
function Brand({ className }: { className: string }) {
  return (
    <Link
      href="/"
      className={`inline-block font-display leading-[0.95] text-ink tracking-[-0.02em] ${className}`}
    >
      fig &amp;
      <br />
      olive
      <span className="mt-[0.5em] ml-[0.3em] block font-label text-[0.35em] leading-none tracking-[0.12em] uppercase">
        Kitchen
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
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
            <Brand className="text-3xl" />
            <nav aria-label="Main" className="flex w-full flex-wrap justify-between gap-x-3 sm:w-auto sm:gap-x-8">
              {nav.map(([label, href]) => (
                <a key={href} href={href} className="link-draw py-3 font-display text-[13px] [--draw:2px] sm:text-base">
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </header>

        <main id="main" className="flex-1">{children}</main>
        <SmoothScroll />

        <footer className="border-t border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 text-sm text-muted sm:grid-cols-3">
            <div className="space-y-2">
              <Brand className="text-5xl" />
              <p>
                {business.street}
                <br />
                {business.locality}, {business.postcode}
              </p>
            </div>
            <div className="space-y-1">
              <a href={`mailto:${business.email}`} className="link-draw block w-fit py-1.5 hover:text-ink">
                {business.email}
              </a>
              <a href={business.instagram} aria-label="Instagram (opens in a new tab)" className="link-draw block w-fit py-1.5 hover:text-ink" rel="noopener" target="_blank">
                Instagram
              </a>
              <a href={business.facebook} aria-label="Facebook (opens in a new tab)" className="link-draw block w-fit py-1.5 hover:text-ink" rel="noopener" target="_blank">
                Facebook
              </a>
            </div>
            <nav aria-label="Legal" className="space-y-1">
              <Link href="/legal#privacy" className="link-draw block w-fit py-1.5 hover:text-ink">Privacy policy</Link>
              <Link href="/legal#terms" className="link-draw block w-fit py-1.5 hover:text-ink">Terms &amp; conditions</Link>
              <Link href="/legal#cookies" className="link-draw block w-fit py-1.5 hover:text-ink">Cookie notice</Link>
            </nav>
          </div>
          <p className="mx-auto max-w-6xl px-6 pb-8 text-xs text-muted">&copy; {business.name}, Dartington</p>
        </footer>
      </body>
    </html>
  );
}
