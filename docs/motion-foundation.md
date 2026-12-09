# SAFARI Motion Foundation

## Lifecycle

`SmoothScrollProvider` is mounted once around the route outlet in `src/routes/__root.tsx`. GSAP, ScrollTrigger, and Lenis are dynamically imported from a client-side effect, so animation packages are not initialized during server rendering. A shared promise registers ScrollTrigger once and prevents duplicate runtime initialization.

The provider creates one Lenis instance after hydration. It listens for changes to `prefers-reduced-motion`; when reduced motion is requested, Lenis is destroyed and native scrolling remains in control. If the preference changes back, the instance is created again. Touch scrolling remains native (`syncTouch: false`).

## Scroll synchronization

Lenis emits scroll updates to `ScrollTrigger.update()`. Lenis's `raf()` is driven by one named callback on the GSAP ticker, with GSAP lag smoothing disabled as recommended by Lenis. Route changes call Lenis `reset()` after navigation and refresh ScrollTrigger after the route has rendered, without forcing a scroll-to-top that could override TanStack Router restoration or hash navigation.

## Cleanup

Effect cleanup removes the preference listener, removes the named GSAP ticker callback, destroys the Lenis instance (which removes its own event listeners), and clears references. A setup generation guard prevents stale async imports from creating a second instance during React Strict Mode or a rapid motion-preference change.

## Reduced motion and interaction ownership

Reduced-motion users retain native scrolling and no Lenis smooth-wheel behavior. The foundation adds no page-level animation. Existing Framer Motion remains responsible for its current component and planner-wizard transitions. Future GSAP work should be opt-in, scoped to elements outside Framer Motion's ownership, and should use `motionDefaults` from `src/lib/motion.ts`; initialize DOM animations in client effects and revert their GSAP context during cleanup.

## Future use

Use `loadMotionRuntime()` only inside a client effect or event handler. It resolves to the shared GSAP, ScrollTrigger, and Lenis constructors on the browser and returns `null` on the server. Check `prefersReducedMotion()` before adding nonessential transforms or parallax. Keep animation targets separate from elements currently controlled by Framer Motion.