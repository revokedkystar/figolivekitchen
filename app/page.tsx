import type { Metadata } from "next";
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
  reviews,
} from "./content";
import { MapEmbed } from "./map-embed";
import { Motion } from "./motion";
import { ContactForm } from "./contact-form";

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
  sameAs: [business.instagram],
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
          <span className={`absolute inset-0 flex items-center justify-center p-4 text-center text-xs uppercase tracking-widest text-muted ${zoom}`}>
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
        <li key={i} className="whitespace-nowrap px-6 font-display text-3xl uppercase md:text-5xl">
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
        className="absolute top-2 right-4 max-w-[calc(100%-2rem)] rounded-md border border-ink bg-bg px-3 py-1.5 font-label text-sm uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-pressed:bg-ink aria-pressed:text-bg"
      >
        Pause scrolling text
      </button>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  className = "",
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`border-t border-border ${className}`}>
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="font-label text-lg uppercase tracking-[0.12em] text-accent">{eyebrow}</p>
        <h2 data-reveal id={`${id}-title`} className="mt-2 mb-10 font-display text-3xl md:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

const ease = "transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const buttonOutline = `inline-block rounded-lg border border-ink px-7 py-3.5 font-display hover:bg-ink hover:text-bg ${ease} ${focusRing}`;

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="min-w-0 space-y-6">
          <p className="font-label text-lg uppercase tracking-[0.12em] text-accent">The Cider Press Centre, Dartington</p>
          <h1 data-reveal className="font-display text-4xl leading-tight md:text-5xl lg:text-6xl">
            Coffee, fresh food and banging local cakes in Dartington
          </h1>
          <p className="max-w-md text-lg text-muted">
            Welcome to Fig & Olive Kitchen! This is an independent café run by Mark and Tess, new to the Dartington area. Come in for
            barista coffee, breakfast, lunch or a slice of local cake. *On selected evenings, we host themed nights.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#menu" className={`inline-block rounded-lg bg-ink px-7 py-3.5 font-display text-bg hover:bg-accent ${ease} ${focusRing}`}>
              View the menu gallery
            </a>
            <a href="#visit" className={buttonOutline}>
              Hours and directions
            </a>
          </div>
        </div>
        <Photo src={photos.hero} alt="Inside Fig & Olive Kitchen" className="aspect-[4/5]" parallax />
      </section>

      <Marquee />

      <Section id="menu" eyebrow="Menu gallery" title="Coffee, food and cakes">
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {menu.map((c) => (
            <li key={c.id} className="group min-w-0 space-y-3">
              <Photo src={c.image} alt={c.title} className="aspect-[4/3]" />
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
        <p className="mt-12 text-sm text-muted">Please tell us about any allergies or dietary needs before you order.</p>
      </Section>

      <Section id="about" eyebrow="About us" title="Mark and Tessa Baines">
        <div className="grid gap-10 md:grid-cols-2">
          <Photo src={photos.about} alt="Mark and Tessa Baines" className="aspect-[4/3]" parallax />
          <div data-scrub-text className="min-w-0 space-y-4 text-lg text-muted">
            <p>
              Fig &amp; Olive Kitchen is Mark and Tessa&rsquo;s café at The Cider Press Centre,
              Shinners Bridge, Dartington.
            </p>
            <p>
              [PLACEHOLDER - THEIR STORY: how they started, what they cook and where they source from. Awaiting copy
              from Mark and Tessa.]
            </p>
          </div>
        </div>
      </Section>

      <Section id="themed-nights" eyebrow="Evenings" title="Themed nights and events" className="bg-surface">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="min-w-0 space-y-6 text-lg text-muted">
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
                <li key={e.title + e.date} className="py-5">
                  <p className="text-sm text-accent">{e.date}</p>
                  <h3 className="mt-1 font-display text-2xl">{e.title}</h3>
                  <p className="mt-1 text-muted">{e.details}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No evenings scheduled right now. New dates go on Instagram.</p>
          )}
        </div>
      </Section>

      <Section id="reviews" eyebrow="Reviews" title="What customers say">
        <ul className="grid gap-6 md:grid-cols-3">
          {reviews.map((r, i) => (
            <li key={i} className="min-w-0 border border-border p-6">
              <blockquote data-reveal className="break-words text-lg">{r.quote}</blockquote>
              <p className="mt-4 text-sm text-muted">
                {r.author}, {r.source}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-12 grid items-center gap-8 border-t border-border pt-10 md:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <h3 className="font-display text-2xl">Leave a review</h3>
            <p className="mt-2 text-muted">Reviews help people in and around Totnes find us.</p>
            <ul className="mt-5 flex flex-wrap gap-4">
              {reviewLinks.map((l) => (
                <li key={l.name}>
                  {l.url ? (
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${l.name} — leave a review (opens in a new tab)`}
                      className={buttonOutline}
                    >
                      {l.name}
                    </a>
                  ) : (
                    <span className="inline-block max-w-full rounded-lg border border-dashed border-border px-7 py-3.5 text-muted">
                      {l.name} [PLACEHOLDER - LINK]
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex size-36 max-w-full items-center justify-center border border-dashed border-border p-3 text-center text-xs text-muted">
            [PLACEHOLDER - REVIEW QR CODE]
          </div>
        </div>
      </Section>

      <Section id="visit" eyebrow="Visit" title="Find us at The Cider Press Centre">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="min-w-0 space-y-10">
            <div>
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
            <div>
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
          <MapEmbed query={mapsQuery} />
        </div>
      </Section>
      <Motion />
    </>
  );
}
