import type { Metadata } from "next";
import { ViewTransition } from "react";
import Image from "next/image";
import {
  business,
  directionsUrl,
  events,
  hours,
  mapsQuery,
  menu,
  photos,
  reviewLinks,
  marquee,
  posters,
  reviews,
} from "./content";
import { MapEmbed } from "./map-embed";
import { Motion } from "./motion";
import { ContactForm } from "./contact-form";
import { ScatterCards } from "./scatter-cards";

// Title, description and Open Graph come from app/layout.tsx; only the per-route URL lives here.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: business.name,
  description:
    "Independent café at The Cider Press Centre, Dartington. Barista coffee, breakfast, lunch, local cakes and themed nights.",
  email: business.email,
  sameAs: [business.instagram, business.facebook],
  hasMap: directionsUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: business.street,
    addressLocality: business.locality,
    addressRegion: business.region,
    postalCode: business.postcode,
    addressCountry: "GB",
  },
  // [PLACEHOLDER] add url, telephone, image and openingHoursSpecification once confirmed
};

// Hover zoom only fires inside a `group` (the menu cards).
const zoom = "transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]";

function Photo({ src, alt, className, parallax = false }: { src: string | null; alt: string; className: string; parallax?: boolean }) {
  return (
    <div data-curtain className={`relative overflow-hidden border border-border bg-surface ${className}`}>
      {/* Parallax layer is 20% taller than its frame so the 8% drift never exposes an edge */}
      <div data-parallax={parallax || undefined} className={`absolute inset-x-0 ${parallax ? "-inset-y-[10%]" : "inset-y-0"}`}>
        {src ? (
          <Image src={src} alt={alt} fill sizes="(min-width: 768px) 50vw, 100vw" className={`object-cover ${zoom}`} />
        ) : (
          <span className={`absolute inset-0 flex items-center justify-center p-4 text-center text-xs tracking-[0.02em] text-muted ${zoom}`}>
            [PLACEHOLDER - PHOTO: {alt}]
          </span>
        )}
      </div>
    </div>
  );
}

function Marquee() {
  const copy = (
    <ul className="flex shrink-0">
      {[...marquee, ...marquee].map((item, i) => (
        <li key={i} className="whitespace-nowrap px-6 font-display text-3xl md:text-5xl">
          {item}
          <span className="pl-12 text-border">/</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative">
      <div data-marquee aria-hidden className="overflow-hidden border-t border-border py-8 md:py-10">
        <div className="flex w-max">
          {copy}
          {copy}
        </div>
      </div>
      <button
        type="button"
        data-marquee-toggle
        aria-pressed="false"
        hidden
        className="absolute top-2 right-4 max-w-[calc(100%-2rem)] rounded-md border border-ink bg-bg px-3 py-1.5 font-label text-sm tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-pressed:bg-ink aria-pressed:text-bg"
      >
        Pause scrolling text
      </button>
    </div>
  );
}

// Reuses the [data-marquee] hook in app/motion.tsx: the track holds two copies so it loops seamlessly.
// Without motion the copy stays hidden and the row scrolls by hand instead.
function MenuCarousel() {
  const cards = (copy: boolean) => (
    <ul data-carousel-copy={copy || undefined} aria-hidden={copy || undefined} className="flex shrink-0 gap-8 pr-8">
      {menu.map((c) => (
        <li key={c.id} className="group w-[78vw] min-w-0 shrink-0 space-y-3 sm:w-[44vw] lg:w-[28vw] xl:w-[24vw]">
          <Photo src={c.image} alt={c.title} className="aspect-[4/5]" />
          <h3 className="font-display text-2xl">{c.title}</h3>
          <p className="text-muted">{c.blurb}</p>
          {c.items.length ? (
            <ul className="divide-y divide-border border-t border-border text-sm">
              {c.items.map((i) => (
                <li key={i.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
                  <span className="min-w-0 break-words">{i.name}</span>
                  <span className="shrink-0">{i.price}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">[PLACEHOLDER - ITEMS AND PRICES]</p>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div data-rise className="relative">
      <div
        data-marquee
        data-carousel
        role="region"
        aria-label="Menu"
        tabIndex={0}
        className="overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <div className="flex w-max">
          {cards(false)}
          {cards(true)}
        </div>
      </div>
      <button
        type="button"
        data-marquee-toggle
        aria-pressed="false"
        hidden
        className="mt-6 rounded-md border border-ink bg-bg px-3 py-1.5 font-label text-sm tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-pressed:bg-ink aria-pressed:text-bg"
      >
        Pause menu carousel
      </button>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  className = "",
  backdrop,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  className?: string;
  backdrop?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`border-t border-border ${backdrop ? "relative overflow-hidden text-bg" : ""} ${className}`}
    >
      {backdrop && (
        // Decorative: the image is a mood backdrop, the section copy carries the content.
        <div aria-hidden className="absolute inset-0">
          <div data-bg-scrub className="absolute inset-x-0 -inset-y-[15%]">
            <Image src={backdrop} alt="" fill sizes="100vw" className="object-cover" />
          </div>
          {/* Ink wash keeps light text above 4.5:1 over any part of the photo */}
          <div className="absolute inset-0 bg-ink/80" />
        </div>
      )}
      <div className="relative mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <p data-scramble className={`font-label text-lg tracking-[0.02em] ${backdrop ? "text-bg" : "text-accent"}`}>
          {eyebrow}
        </p>
        <h2 data-reveal id={`${id}-title`} className="mt-2 mb-10 font-display text-3xl md:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

// Longest review becomes the feature quote; the rest sit beside it as tilted notes.
function Reviews() {
  const [featured, ...notes] = [...reviews].sort((a, b) => b.quote.length - a.quote.length);
  if (!featured) return null;
  const tilts = ["-rotate-2", "rotate-2", "-rotate-1"];
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <figure data-rise className="relative mt-10 min-w-0 md:mt-14">
        <span aria-hidden className="absolute -top-14 -left-3 font-display text-[9rem] leading-none text-border select-none md:-top-20 md:text-[12rem]">
          &ldquo;
        </span>
        {/* Lighter cut of the display face: Black weight is too dense for a paragraph-length quote */}
        <blockquote className="relative font-display text-xl leading-snug [font-variation-settings:'SOFT'_100,'wght'_500] md:text-[1.75rem]">{featured.quote}</blockquote>
        <figcaption className="mt-8 flex items-center gap-4">
          <Initial name={featured.author} />
          <span>
            <span className="block font-label text-xl">{featured.author}</span>
            <span className="text-sm text-muted">via {featured.source}</span>
          </span>
        </figcaption>
      </figure>
      <ul className="grid gap-8">
        {notes.map((r, i) => (
          <li key={r.author} data-rise>
            <figure
              className={`${tilts[i % tilts.length]} rounded-2xl border border-border bg-white/60 p-7 shadow-[0_18px_40px_-24px_rgb(85_74_70/0.45)] transition-[rotate,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:rotate-0`}
            >
              <blockquote className="text-lg leading-relaxed">&ldquo;{r.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <Initial name={r.author} small />
                <span>
                  <span className="block font-label text-lg">{r.author}</span>
                  <span className="text-sm text-muted">via {r.source}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Initial({ name, small = false }: { name: string; small?: boolean }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-display text-bg ${small ? "size-10 text-lg" : "size-14 text-2xl"}`}>
      {name.charAt(0)}
    </span>
  );
}

const ease = "transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const buttonOutline = `inline-block rounded-lg border border-ink px-7 py-3.5 font-display hover:bg-ink hover:text-bg ${ease} ${focusRing}`;

export default function Home() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <ScatterCards cards={posters}>
        <section className="space-y-6 text-center">
          <p data-scramble className="font-label text-lg tracking-[0.02em] text-accent">The Cider Press Centre, Dartington</p>
          <h1 data-reveal="chars" className="font-display text-4xl leading-tight md:text-5xl lg:text-6xl">
            Coffee, fresh food and banging freshly baked cakes
          </h1>
          <p data-rise className="mx-auto max-w-md text-lg text-muted">
            Welcome to Fig &amp; Olive Kitchen! We are a warm and welcoming independent café, new to the Dartington area. Come in for
            barista coffee, breakfast, lunch or a slice of local cake. *On selected evenings, we host themed nights.
          </p>
          <div data-rise className="flex flex-wrap justify-center gap-4">
            <a href="#menu" className={`inline-block rounded-lg bg-ink px-7 py-3.5 font-display text-bg hover:bg-accent ${ease} ${focusRing}`}>
              View the menu gallery
            </a>
            <a href="#visit" className={buttonOutline}>
              Hours and directions
            </a>
          </div>
        </section>
      </ScatterCards>

      <Marquee />

      <Section id="menu" eyebrow="Menu gallery" title="Coffee, food and cakes">
        <MenuCarousel />
      </Section>

      <Section id="about" eyebrow="Who we are" title="About us" backdrop={photos.about ?? undefined} className="flex min-h-svh items-center">
        <div className="max-w-2xl">
          <div data-scrub-text className="min-w-0 space-y-4 text-xl md:text-2xl">
            <p>Fig &amp; Olive Kitchen is a warm and welcoming café within The Cider Press Centre, Dartington.</p>
            <p>
              We serve delicious breakfast / brunch / lunch options all day, with great coffee and cake. We also have a well
              stocked bar, from beers and wines to cocktails and smoothies!
            </p>
          </div>
        </div>
      </Section>

      <Section id="themed-nights" eyebrow="Evenings" title="Themed nights and events" className="bg-surface">
        <div className="grid gap-10 md:grid-cols-2">
          <div data-rise className="min-w-0 space-y-6 text-lg text-muted">
            <p>
              On selected evenings we host themed nights. Follow us on Instagram for dates, or email us to ask about
              the next one.
            </p>
            <div className="flex flex-wrap gap-4 text-base text-ink">
              <a
                href={business.instagram}
                target="_blank"
                rel="noopener"
                aria-label="Instagram — Fig & Olive Kitchen (opens in a new tab)"
                className={buttonOutline}
              >
                Instagram
              </a>
              <a
                href={`mailto:${business.email}?subject=Themed%20night`}
                aria-label={`Email us about themed nights (${business.email})`}
                className={buttonOutline}
              >
                Email us
              </a>
            </div>
          </div>
          {events.length ? (
            <ul className="min-w-0 divide-y divide-border border-y border-border">
              {events.map((e) => (
                <li key={e.title + e.date} data-rise className="py-5">
                  {e.date && <p className="text-sm text-accent">{e.date}</p>}
                  <h3 className="mt-1 font-display text-2xl">{e.title}</h3>
                  {e.details && <p className="mt-1 text-muted">{e.details}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p data-rise className="text-muted">No evenings scheduled right now. New dates go on Instagram.</p>
          )}
        </div>
      </Section>

      <Section id="reviews" eyebrow="Reviews" title="Kind words from our tables">
        <Reviews />
        <div data-rise className="relative mt-20 overflow-hidden rounded-3xl bg-ink px-8 py-12 text-bg md:px-14 md:py-16">
          {/* Decorative oversized quote mark echoing the testimonials above */}
          <span aria-hidden className="pointer-events-none absolute -top-16 -right-4 font-display text-[18rem] leading-none text-bg/10 select-none">
            &rdquo;
          </span>
          <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <p className="font-label text-lg tracking-[0.02em] text-bg/80">Been in for a coffee?</p>

              <h3 className="mt-2 font-display text-3xl md:text-5xl">Leave us a review</h3>
              <p className="mt-4 max-w-md text-bg/80">Reviews help people in and around Totnes find us. A line or two makes a real difference.</p>
              <ul className="mt-8 flex flex-wrap gap-4">
                {reviewLinks.map((l) => (
                  <li key={l.name}>
                    {l.url ? (
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener"
                        aria-label={`${l.name} — leave a review (opens in a new tab)`}
                        className={`inline-block rounded-lg border border-bg px-7 py-3.5 font-display hover:bg-bg hover:text-ink ${ease} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg`}
                      >
                        {l.name}
                      </a>
                    ) : (
                      <span className="inline-block max-w-full rounded-lg border border-dashed border-bg/50 px-7 py-3.5 text-bg/80">
                        {l.name} [PLACEHOLDER - LINK]
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex size-40 max-w-full rotate-3 items-center justify-center rounded-xl bg-bg p-3 text-center text-xs text-muted">
              [PLACEHOLDER - REVIEW QR CODE]
            </div>
          </div>
        </div>
      </Section>

      <Section id="visit" eyebrow="Visit" title="Find us at The Cider Press Centre">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="min-w-0 space-y-10">
            <div data-rise>
              <h3 className="font-display text-2xl">Address</h3>
              <address className="mt-2 not-italic text-muted">
                {business.name}
                <br />
                {business.street}
                <br />
                {business.locality}, {business.region}
                <br />
                {business.postcode}
              </address>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener"
                aria-label="Get directions to Fig & Olive Kitchen on Google Maps (opens in a new tab)"
                className={`mt-3 inline-block underline underline-offset-4 hover:text-accent ${focusRing}`}
              >
                Get directions
              </a>
            </div>
            <div data-rise>
              <h3 className="font-display text-2xl">Opening hours</h3>
              <dl className="mt-3 divide-y divide-border border-y border-border">
                {hours.map((h) => (
                  <div key={h.days} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
                    <dt>{h.days}</dt>
                    <dd className="min-w-0 break-words text-right text-muted">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {/* Contact details and the enquiry form share one panel, styled like the review cards */}
            <div data-rise className="space-y-10 rounded-3xl border border-border bg-white/60 p-6 shadow-[0_18px_40px_-24px_rgb(85_74_70/0.45)] md:p-10">
              <div>
                <h3 className="font-display text-2xl">Contact</h3>
                <a
                  href={`mailto:${business.email}`}
                  aria-label={`Email ${business.name} at ${business.email}`}
                  className="link-draw mt-2 block w-fit max-w-full break-words"
                >
                  {business.email}
                </a>
                <a
                  href={business.instagram}
                  target="_blank"
                  rel="noopener"
                  aria-label="Instagram @figandolivekitchendartington (opens in a new tab)"
                  className="link-draw block w-fit max-w-full break-words"
                >
                  Instagram @figandolivekitchendartington
                </a>
              </div>
              <div>
                <h3 className="font-display text-2xl">Send us an enquiry</h3>
                <p className="mt-2 text-muted">Questions about the café or a themed evening? Send us a message.</p>
                <ContactForm email={business.email} />
              </div>
            </div>
          </div>
          <MapEmbed query={mapsQuery} />
        </div>
      </Section>
      <Motion />
    </ViewTransition>
  );
}
