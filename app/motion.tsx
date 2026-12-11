"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

const motionOK = "(prefers-reduced-motion: no-preference)";
// Heavy paper settling: a long, soft deceleration with no overshoot.
const settle = "power4.out";
const els = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

// Motion is decoration: if setup throws, log it and show the page unanimated rather than break it.
const safely = (setup: () => void | (() => void)) => () => {
  try {
    return setup();
  } catch (error) {
    console.error("Motion disabled:", error);
    delete document.documentElement.dataset.motion;
  }
};

// gsap.matchMedia is a gsap.context scoped to the motion-OK query, so everything below reverts on
// unmount or when the visitor switches to reduced motion.

// Site-wide smooth scrolling; lives in the layout because it never touches page markup.
export function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(motionOK, safely(() => {
      const lenis = new Lenis({ anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      // One clock for Lenis and ScrollTrigger, so scrubbed tweens never drift from the scroll position.
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    }));
    return () => mm.revert();
  }, []);

  return null;
}

// Drives every data-* motion hook on the page. Render it inside the page it animates, never the
// layout: its effect then runs only after that page has hydrated, so it can't mutate server HTML
// before React checks it (which caused hydration mismatch errors).
export function Motion() {
  useEffect(() => {
    clearTimeout((window as Window & { motionFailsafe?: number }).motionFailsafe);
    const mm = gsap.matchMedia();
    mm.add(motionOK, safely(() => {
      for (const el of els("[data-reveal]")) {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true, // re-splits when fonts load or the width changes, so line breaks stay true
          onSplit: (self) => {
            gsap.set(el, { visibility: "visible" });
            return gsap.from(self.lines, {
              yPercent: 100,
              duration: 1.4,
              ease: settle,
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          },
        });
      }

      for (const el of els("[data-scrub-text]")) {
        SplitText.create(el, {
          type: "words",
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.2 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
              },
            ),
        });
      }

      for (const el of els("[data-curtain]")) {
        gsap
          .timeline({
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            defaults: { duration: 1.6, ease: settle },
          })
          .fromTo(el, { clipPath: "inset(12% 0% 12% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" })
          .from(el.firstElementChild, { scale: 1.08 }, 0);
      }

      for (const el of els("[data-parallax]")) {
        gsap.fromTo(
          el,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 1 },
          },
        );
      }

      const cleanups: (() => void)[] = [];
      for (const el of els("[data-marquee]")) {
        const setX = gsap.quickSetter(el.firstElementChild, "xPercent");
        const wrap = gsap.utils.wrap(-50, 0); // the track holds two identical copies
        let x = 0, speed = 1, direction = 1, boost = 0, hovered = false, paused = false;
        const tick = (_time: number, deltaMs: number) => {
          boost *= 0.94;
          const target = hovered || paused ? 0 : direction * (1 + boost);
          speed += (target - speed) * 0.05; // ease toward the target so pauses and reversals glide
          if (target === 0 && Math.abs(speed) < 0.01) speed = 0; // a pause must fully stop, not creep
          x = wrap(x - speed * deltaMs * 0.0005); // about 75px/s at rest on desktop
          setX(x);
        };
        gsap.ticker.add(tick);
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            direction = self.direction;
            boost = Math.min(Math.abs(self.getVelocity()) / 400, 5);
          },
        });
        const enter = () => (hovered = true);
        const leave = () => (hovered = false);
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointerleave", leave);
        // WCAG 2.2.2: auto-moving content needs a pause control; it only appears when the marquee moves.
        const toggle = el.parentElement?.querySelector<HTMLButtonElement>("[data-marquee-toggle]");
        const onToggle = () => {
          paused = !paused;
          toggle?.setAttribute("aria-pressed", String(paused));
        };
        toggle?.addEventListener("click", onToggle);
        if (toggle) toggle.hidden = false;
        cleanups.push(() => {
          gsap.ticker.remove(tick);
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointerleave", leave);
          toggle?.removeEventListener("click", onToggle);
          if (toggle) toggle.hidden = true;
        });
      }
      return () => cleanups.forEach((cleanup) => cleanup());
    }));
    return () => mm.revert();
  }, []);

  return null;
}
