'use client';

import { useEffect } from 'react';
import { gsap, ScrollTrigger, SplitText } from './gsap';

/**
 * Restrained page motion, attached through data attributes:
 *
 *  [data-hero-title]     headline lines rise out of a mask on load
 *  [data-hero-item]      hero copy, buttons and cards fade up on load
 *  [data-reveal=words]   a statement fills in from grey to ink, word by word, with the scroll
 *  [data-reveal=lines]   section headings: line-by-line reveal on scroll
 *  [data-reveal=fade]    gentle fade-up on scroll
 *  [data-reveal=clip]    images rise and settle into place on scroll (compositor-only)
 *  [data-reveal=mask]    image frames wipe open from the bottom while the image settles
 *  [data-stagger]        a grid revealed as one group (children: [data-stagger-item])
 *  [data-count]          a number counts up from zero when it enters ("1,000+" keeps its format)
 *  [data-inview]         gets the class `in-view` once on screen (drives CSS-only effects)
 *  [data-expand]         a full-bleed panel grows from an inset, rounded frame to the full width
 *                        with the scroll (`data-expand="load"`: tied to the first screen)
 *  [data-scrub-x="n"]    a row slides n% sideways across its pass through the viewport
 *  [data-parallax]       images drift a few percent inside their frame (≥768px only)
 *  [data-drift="n"]      a whole element floats n px against the scroll (≥768px only)
 *
 * Timing: quick and quiet. Reveals settle in 0.7 to 0.9s with a strong ease-out and travel at most
 * 24px, so content is readable almost as soon as it enters.
 *
 * With prefers-reduced-motion nothing moves: sections below the fold only fade in (opacity, no
 * travel), and the scrubbed and parallax effects are off. The CSS pre-states for the full
 * motion only apply under `has-motion`.
 * Scrolling is never pinned or hijacked.
 */
export function PageMotion() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('has-motion')) {
      root.classList.add('motion-ready');
      return gentleFades();
    }

    const splits: SplitText[] = [];
    const restores: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const ease = 'expo.out';
      // Play once and stay. Not `once: true`: with GSAP 3.15, a fire-once trigger that is already
      // passed on load (opening a #hash link) kills itself mid-refresh and the page throws.
      const once = { start: 'top 88%', toggleActions: 'play none none none' } as const;

      const splitLines = (el: Element) => {
        // Headings may carry an aria-label, so they keep SplitText's default (label on the heading,
        // lines hidden). Paragraphs may not: their lines stay as plain, readable text.
        const aria = /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none';
        const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria });
        splits.push(split);
        gsap.set(el, { opacity: 1 });
        return split.lines;
      };

      // Hero: one short, orchestrated entrance.
      const hero = gsap.timeline({ defaults: { ease } });
      const heroTitle = document.querySelector('[data-hero-title]');
      if (heroTitle) {
        hero.fromTo(splitLines(heroTitle), { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.07 }, 0.1);
      }
      hero.fromTo(
        '[data-hero-item]',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, clearProps: 'transform' },
        0.3,
      );

      // Statement: words fill from grey to ink while the paragraph crosses the viewport.
      gsap.utils.toArray<HTMLElement>('[data-reveal="words"]').forEach((el) => {
        // aria: 'none' keeps the words as ordinary text for screen readers. The default puts an
        // aria-label on the <p>, which paragraphs may not carry, and hides every word.
        const split = new SplitText(el, { type: 'words', aria: 'none' });
        splits.push(split);
        gsap.fromTo(
          split.words,
          { color: '#735c47' } /* warm brown at 4.5:1 or better: readable before the words fill in to ink */,
          {
            color: (i, target: Element) => getComputedStyle(target.parentElement ?? el).color,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        );
      });

      // Section headings.
      gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        const lines = splitLines(el);
        gsap.fromTo(
          lines,
          { yPercent: 105 },
          { yPercent: 0, duration: 0.8, ease, stagger: 0.06, scrollTrigger: { trigger: el, ...once } },
        );
      });

      // Fades.
      gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease,
            clearProps: 'transform',
            scrollTrigger: { trigger: el, ...once },
          },
        );
      });

      // Image reveals: transform + opacity only, so they run on the compositor (no repaint per
      // frame). The frame is animated, never the image inside it, whose transform belongs to
      // the parallax tween; two tweens on one transform is a classic source of jitter.
      gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease,
            force3D: true,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, ...once },
          },
        );
      });

      // Mask reveals: the frame wipes open while the image inside eases back from a zoom.
      gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]').forEach((el) => {
        const inner = el.querySelector('img, video');
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, ...once } });
        tl.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' },
          0,
        );
        if (inner) tl.fromTo(inner, { scale: 1.12 }, { scale: 1, duration: 1.3, ease, force3D: true }, 0);
      });

      // Counters: server-rendered with the final value, counted up from zero on entry.
      const numberFormat = new Intl.NumberFormat('en-US');
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const text = el.textContent ?? '';
        const match = /[\d,]+/.exec(text);
        if (!match) return;
        const target = Number(match[0].replace(/,/g, ''));
        const prefix = text.slice(0, match.index);
        const suffix = text.slice(match.index + match[0].length);
        const state = { value: 0 };
        const render = () => {
          el.textContent = prefix + numberFormat.format(Math.round(state.value)) + suffix;
        };
        render();
        restores.push(() => {
          el.textContent = text;
        });
        gsap.to(state, {
          value: target,
          duration: 2.2,
          ease: 'power3.out',
          onUpdate: render,
          // Start as soon as the number is on screen, so it is never seen resting at zero.
          scrollTrigger: { trigger: el, start: 'top bottom', toggleActions: 'play none none none' },
        });
      });

      // CSS-driven effects (rules drawing in, strike-throughs): just flag the element.
      gsap.utils.toArray<HTMLElement>('[data-inview]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 82%',
          onEnter: () => el.classList.add('in-view'),
        });
        restores.push(() => el.classList.remove('in-view'));
      });

      // Full-bleed panels open out from an inset frame. clip-path keeps it on the compositor.
      gsap.utils.toArray<HTMLElement>('[data-expand]').forEach((el) => {
        const onLoad = el.dataset.expand === 'load';
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 2.5% 0% 2.5% round 20px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: onLoad
              ? { start: 0, end: () => window.innerHeight * 0.55, scrub: true }
              : { trigger: el, start: 'top 92%', end: 'top 40%', scrub: true },
          },
        );
      });

      // Printed frames: on wide, tall screens the pinned stage (CSS sticky) holds while the scroll
      // slides the filmstrip sideways; the progress bar fills with it. Elsewhere it stays a native
      // swipeable row.
      const prints = document.querySelector<HTMLElement>('[data-prints]');
      if (prints && window.matchMedia('(min-width: 768px) and (min-height: 640px)').matches) {
        const viewport = prints.querySelector<HTMLElement>('.hm-prints__viewport');
        const strip = prints.querySelector<HTMLElement>('.hm-prints__strip');
        if (viewport && strip) {
          const distance = () => Math.max(0, strip.scrollWidth - viewport.clientWidth);
          const setDistance = () => prints.style.setProperty('--prints-dist', `${distance()}px`);
          ScrollTrigger.addEventListener('refreshInit', setDistance);
          setDistance();
          gsap.to(strip, {
            x: () => -distance(),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: prints,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const start = viewport.clientWidth / strip.scrollWidth;
                prints.style.setProperty('--prints-progress', String(start + (1 - start) * self.progress));
              },
            },
          });
          restores.push(() => {
            ScrollTrigger.removeEventListener('refreshInit', setDistance);
            prints.style.removeProperty('--prints-dist');
            prints.style.removeProperty('--prints-progress');
          });
        }
      }

      // The program: one format opens at a time. On wide, tall screens the list is held (sticky)
      // while the scroll steps through it; elsewhere it follows the list's progress as it scrolls
      // past. Either way the choice comes from scroll progress, not from the rows' positions, so
      // opening one never shifts what the next step picks. The open row also steps one at a time
      // with a short dwell, so a fast scroll cannot flick past formats. Hover pauses while scrolling.
      const eco = document.querySelector<HTMLElement>('.eco');
      const ecoRows = eco ? Array.from(eco.querySelectorAll<HTMLElement>('.eco__row')) : [];
      if (eco && ecoRows.length > 1) {
        const stage = eco.closest<HTMLElement>('.hm-eco__stage');
        const spacer = stage?.querySelector<HTMLElement>('.hm-eco__spacer') ?? null;
        const held = window.matchMedia('(min-width: 768px) and (min-height: 700px)').matches && !!stage && !!spacer;
        const DWELL = 650;
        let active = 0;
        let target = 0;
        let changedAt = 0;
        let stepTimer = 0;
        let idle = 0;
        const activate = (index: number) => {
          active = index;
          changedAt = performance.now();
          ecoRows.forEach((row, i) => row.classList.toggle('is-active', i === index));
        };
        const step = () => {
          if (active === target) return;
          const wait = DWELL - (performance.now() - changedAt);
          if (wait > 0) {
            stepTimer = window.setTimeout(step, wait);
            return;
          }
          activate(active + Math.sign(target - active));
          if (active !== target) stepTimer = window.setTimeout(step, DWELL);
        };
        ScrollTrigger.create(
          held
            ? {
                trigger: stage,
                start: () => `top ${parseFloat(getComputedStyle(eco.closest('.hm-eco__pin')!).top) || 0}px`,
                end: () => `+=${spacer!.offsetHeight}`,
                invalidateOnRefresh: true,
                onUpdate: (self) => update(self.progress),
              }
            : { trigger: eco, start: 'top 62%', end: 'bottom 50%', onUpdate: (self) => update(self.progress) },
        );
        function update(progress: number) {
          target = Math.min(ecoRows.length - 1, Math.floor(progress * ecoRows.length));
          window.clearTimeout(stepTimer);
          step();
          eco!.classList.add('is-scrolling');
          window.clearTimeout(idle);
          idle = window.setTimeout(() => eco!.classList.remove('is-scrolling'), 220);
        }
        restores.push(() => {
          window.clearTimeout(idle);
          window.clearTimeout(stepTimer);
          eco.classList.remove('is-scrolling');
          ecoRows.forEach((row, i) => row.classList.toggle('is-active', i === 0));
        });
      }

      // Rows that slide sideways with the scroll (gallery).
      gsap.utils.toArray<HTMLElement>('[data-scrub-x]').forEach((el) => {
        const amount = Number(el.dataset.scrubX) || 0;
        gsap.fromTo(
          el,
          { xPercent: amount > 0 ? -amount : 0 },
          {
            xPercent: amount > 0 ? 0 : amount,
            ease: 'none',
            force3D: true,
            scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      // Grids reveal as one group with a short stagger.
      gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        gsap.fromTo(
          items,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease,
            stagger: { each: 0.05, from: 'start' },
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: { trigger: group, start: 'top 85%', toggleActions: 'play none none none' },
          },
        );
      });

      // Subtle parallax on large images, larger screens only.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        // The hero photo: its frame sticks to the viewport (CSS) while the stage scrolls past, and
        // opens from an inset rounded card to the whole screen as the picture zooms out. Zoom never
        // drops below 1, so the picture always covers its frame. It starts with the first scroll.
        gsap.utils.toArray<HTMLElement>('[data-hero-photo]').forEach((figure) => {
          const pin = figure.querySelector<HTMLElement>('.hm-hero__pin');
          const img = figure.querySelector<HTMLElement>('[data-parallax]');
          const caption = figure.querySelector<HTMLElement>('.hm-hero__caption');
          if (!pin) return;
          // Runs from the very first pixel of scroll to the moment the frame is full screen and about
          // to be released: the frame pushes outward while the picture pulls back (a dolly zoom).
          const tl = gsap.timeline({
            defaults: { ease: 'power1.out' },
            scrollTrigger: {
              start: 0,
              end: () => figure.getBoundingClientRect().top + window.scrollY + figure.offsetHeight - window.innerHeight,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          tl.fromTo(
            pin,
            { clipPath: 'inset(9% 7% 9% 7% round 28px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
            0,
          );
          if (img) tl.fromTo(img, { scale: 1.4 }, { scale: 1, force3D: true }, 0);
          if (caption) tl.fromTo(caption, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none' }, 0.6);
        });

        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((img) => {
          if (img.closest('[data-hero-photo]')) return;
          const frame = img.parentElement ?? img;
          gsap.fromTo(
            img,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              // Keep the GPU layer for the whole scrub; with force3D "auto" GSAP drops it at
              // progress 0/1 and re-creates it on the next frame, which stutters.
              force3D: true,
              scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
        });

        // Floating elements move against the scroll at their own pace.
        gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
          const amount = Number(el.dataset.drift) || 0;
          gsap.fromTo(
            el,
            { y: amount },
            {
              y: -amount,
              ease: 'none',
              force3D: true,
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
        });
      });
    });

    root.classList.add('motion-ready');
    // Fonts can change line breaks; recompute trigger positions once they settle.
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      ctx.revert();
      splits.forEach((s) => s.revert());
      restores.forEach((restore) => restore());
    };
  }, []);

  return null;
}

/**
 * Reduced motion: fewer and gentler, not none. Blocks that start below the fold fade in
 * (opacity only, no travel) when they enter; anything already on screen stays as it is.
 */
function gentleFades() {
  const targets = document.querySelectorAll<HTMLElement>(
    '[data-reveal="fade"], [data-reveal="clip"], [data-reveal="mask"], [data-stagger-item]',
  );
  if (!('IntersectionObserver' in window) || targets.length === 0) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.classList.remove('rm-hidden');
        // A one-off opacity fade (WAAPI), so no transition is left on the element afterwards.
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        observer.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('rm-hidden');
    observer.observe(el);
  });
  return () => {
    observer.disconnect();
    targets.forEach((el) => el.classList.remove('rm-hidden'));
  };
}
