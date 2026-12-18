"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Lenis from "lenis";
import { runMotionSetup, tickMarquee, updateMarqueeScroll } from "./motion-helpers.mjs";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const motionOK = "(prefers-reduced-motion: no-preference)";
// Heavy paper settling: a long, soft deceleration with no overshoot.
const settle = "power4.out";
const els = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);

// Motion is decoration: if setup throws, log it and show the page unanimated rather than break it.
const safely = (setup: () => void | (() => void)) => () =>
  runMotionSetup(setup, (error) => {
    console.error("Motion disabled:", error);
    delete document.documentElement.dataset.motion;
  });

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
    const motionPreference = window.matchMedia(motionOK);
    const showIfReduced = () => {
      if (!motionPreference.matches) delete document.documentElement.dataset.motion;
    };
    motionPreference.addEventListener("change", showIfReduced);
    const mm = gsap.matchMedia();
    mm.add(motionOK, safely(() => {
      // One-shot reveals use toggleActions, not once: true. A once trigger that is already past its start
      // kills itself during ScrollTrigger's creation-time refresh, and when the page mounts scrolled down
      // (Back from /legal, reload) that shrinks GSAP's trigger list mid-loop and throws "reading 'end'".
      // Headings: words rise out of line masks with a slight tilt. data-reveal="chars" goes letter by letter.
      for (const el of els("[data-reveal]")) {
        const chars = el.dataset.reveal === "chars";
        SplitText.create(el, {
          type: chars ? "lines,words,chars" : "lines,words",
          mask: "lines",
          // aria-label (SplitText's default) is only read on headings; elsewhere keep the split words readable.
          aria: /^H[1-6]$/.test(el.tagName) ? "auto" : "none",
          autoSplit: true, // re-splits when fonts load or the width changes, so line breaks stay true
          onSplit: (self) => {
            gsap.set(el, { visibility: "visible" });
            return gsap.from(chars ? self.chars : self.words, {
              yPercent: 110,
              rotate: chars ? 8 : 4,
              transformOrigin: "0% 100%",
              duration: 1.3,
              ease: settle,
              stagger: chars ? 0.022 : 0.05,
              scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" },
            });
          },
        });
      }

      // Eyebrow labels decode from random letters as their section arrives.
      for (const el of els("[data-scramble]")) {
        const text = el.textContent ?? "";
        gsap.set(el, { visibility: "visible" });
        gsap.to(el, {
          duration: 1.2,
          ease: "none",
          scrambleText: { text, chars: "lowerCase", speed: 0.6, revealDelay: 0.2 },
          scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" },
        });
      }

      // Body copy brightens word by word as it is scrolled through.
      for (const el of els("[data-scrub-text]")) {
        SplitText.create(el, {
          type: "words",
          aria: "none", // a div can't carry aria-label, so the default would hide this copy from screen readers
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.15 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 55%", scrub: true },
              },
            ),
        });
      }

      // Blocks rise into place; siblings entering together cascade instead of popping at once.
      const risers = els("[data-rise]");
      if (risers.length) gsap.set(risers, { y: 56, rotate: 1.5, transformOrigin: "0% 0%" });
      ScrollTrigger.batch(risers, {
        start: "top 90%",
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, rotate: 0, duration: 1.2, ease: settle, stagger: 0.12, overwrite: true }),
      });

      // Photos wipe up from the bottom edge while the image inside settles from a zoom.
      for (const el of els("[data-curtain]")) {
        gsap
          .timeline({
            scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" },
            defaults: { duration: 1.6, ease: "expo.inOut" },
          })
          .fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" })
          .from(el.firstElementChild, { scale: 1.3, duration: 2, ease: settle }, 0);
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

      // Full-bleed section backdrops drift and settle from a zoom, tied directly to scroll position.
      for (const el of els("[data-bg-scrub]")) {
        const section = el.closest("section");
        if (!section) continue;
        gsap.fromTo(
          el,
          { yPercent: -12, scale: 1.2 },
          {
            yPercent: 12,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }

      const cleanups: (() => void)[] = [];
      for (const el of els("[data-marquee]")) {
        const track = el.firstElementChild;
        if (!track) continue;
        const setX = gsap.quickSetter(track, "xPercent");
        // Fast scrolling leans the type into the direction of travel, then it springs back upright.
        const setSkew = gsap.quickSetter(track, "skewX", "deg");
        const wrap = gsap.utils.wrap(-50, 0); // the track holds two identical copies
        const state = { x: 0, speed: 1, direction: 1, boost: 0, lean: 0, hovered: false, paused: false };
        const tick = (_time: number, deltaMs: number) => {
          tickMarquee(state, deltaMs, wrap); // about 75px/s at rest on desktop
          setX(state.x);
          setSkew(state.paused ? 0 : state.lean);
        };
        gsap.ticker.add(tick);
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            updateMarqueeScroll(state, self.direction, self.getVelocity());
          },
        });
        const enter = () => (state.hovered = true);
        const leave = () => (state.hovered = false);
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointerleave", leave);
        // Keyboard focus slows it to a stop too, so focused content doesn't slide away.
        el.addEventListener("focusin", enter);
        el.addEventListener("focusout", leave);
        // WCAG 2.2.2: auto-moving content needs a pause control; it only appears when the marquee moves.
        const toggle = el.parentElement?.querySelector<HTMLButtonElement>("[data-marquee-toggle]");
        const onToggle = () => {
          state.paused = !state.paused;
          toggle?.setAttribute("aria-pressed", String(state.paused));
        };
        toggle?.addEventListener("click", onToggle);
        if (toggle) toggle.hidden = false;
        cleanups.push(() => {
          gsap.ticker.remove(tick);
          gsap.set(track, { clearProps: "skewX" });
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointerleave", leave);
          el.removeEventListener("focusin", enter);
          el.removeEventListener("focusout", leave);
          toggle?.removeEventListener("click", onToggle);
          if (toggle) toggle.hidden = true;
        });
      }
      return () => cleanups.forEach((cleanup) => cleanup());
    }));
    // Scattered poster cards: staggered entrance, then colour scrubbed in as the band is scrolled through.
    mm.add(motionOK, safely(() => {
      for (const band of els("[data-scatter]")) {
        const cards = gsap.utils.toArray<HTMLElement>("[data-scatter-card]", band);
        gsap.fromTo(cards, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.2, delay: 0.2, ease: settle, stagger: 0.08 });
        gsap.fromTo(
          cards,
          { filter: "grayscale(1) contrast(0.9)" },
          {
            filter: "grayscale(0) contrast(1)",
            ease: "none",
            // clamp() keeps progress at 0 on load even if the band sits at the top of the page.
            scrollTrigger: { trigger: band, start: "clamp(top 75%)", end: "clamp(bottom 75%)", scrub: true },
          },
        );
      }
    }));
    // Parallax only with a fine pointer: touch scrolling stays light.
    mm.add(`${motionOK} and (pointer: fine)`, safely(() => {
      for (const card of els("[data-scatter-card]")) {
        const speed = Number(card.dataset.speed) || 0;
        const tilt = Number(card.dataset.tilt) || 0;
        gsap.fromTo(
          card,
          { y: speed * 50, rotation: 0 },
          {
            y: speed * -50,
            rotation: tilt * -0.25, // eases a quarter of the way back towards upright
            ease: "none",
            scrollTrigger: { trigger: card.closest("[data-scatter]"), start: "top bottom", end: "bottom top", scrub: 1 },
          },
        );
      }
    }));
    return () => {
      motionPreference.removeEventListener("change", showIfReduced);
      mm.revert();
    };
  }, []);

  return null;
}
