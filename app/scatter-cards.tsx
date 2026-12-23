import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import type { PosterCard } from "./content";
import { shouldRenderScatterCards } from "./scatter-card-helpers.mjs";

const pct = (n?: number) => (n === undefined ? undefined : `${n}%`);

// Decorative band of scattered poster cards with an empty centre column for `children`.
// Motion (entrance, scroll colour, parallax) is wired in app/motion.tsx via the data-scatter hooks.
export function ScatterCards({ cards, children, className = "" }: { cards: PosterCard[]; children?: ReactNode; className?: string }) {
  if (!shouldRenderScatterCards(cards, children)) return null;

  return (
    <div data-scatter className={`pointer-events-none relative min-h-svh overflow-clip ${className}`}>
      {cards.map((c, i) => (
        <div
          key={c.src + i}
          data-scatter-card
          data-speed={c.parallaxSpeed}
          data-tilt={c.rotate}
          className={`pointer-events-auto absolute w-(--w-mobile) will-change-transform lg:w-(--w) ${c.mobile ? "" : "max-lg:hidden"}`}
          style={
            {
              "--w": `${c.width}vw`,
              "--w-mobile": `${c.width * 1.7}vw`,
              top: pct(c.position.top),
              left: pct(c.position.left),
              right: pct(c.position.right),
              bottom: pct(c.position.bottom),
              zIndex: c.zIndex,
            } as CSSProperties
          }
        >
          <div
            style={{ "--r": `${c.rotate}deg`, "--r-hover": `${c.rotate * 0.6}deg` } as CSSProperties}
            className="relative rotate-(--r) transition-[rotate,scale] duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:opacity-0 after:shadow-2xl after:transition-opacity after:duration-[600ms] hover:scale-103 hover:rotate-(--r-hover) hover:after:opacity-100 motion-reduce:transition-none"
          >
            <div className="relative overflow-hidden rounded-2xl bg-surface shadow-md" style={{ aspectRatio: c.aspectRatio }}>
              {/* The band is the hero, so its cards are above the fold: load them straight away */}
              <Image src={c.src} alt={c.alt ?? ""} fill loading="eager" sizes="(min-width: 1024px) 15vw, 30vw" className="object-cover" />
            </div>
          </div>
        </div>
      ))}
      {children && (
        // The copy sits in the flow so the band grows to fit it (nothing clipped on short screens). Below lg it gets
        // extra room above and below, so the corner cards never sit over the text.
        <div className="relative z-20 flex min-h-svh items-center justify-center px-6 py-20 *:pointer-events-auto max-lg:py-[50vw]">
          <div className="w-full max-w-[40vw] max-lg:max-w-full">{children}</div>
        </div>
      )}
    </div>
  );
}
