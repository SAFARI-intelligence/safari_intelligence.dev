export interface MotionRuntime {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  Lenis: typeof import("lenis").default;
}

let runtimePromise: Promise<MotionRuntime> | null = null;

async function createMotionRuntime(): Promise<MotionRuntime> {
  const [gsapModule, scrollTriggerModule, lenisModule] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("lenis"),
  ]);

  const gsap = gsapModule.gsap;
  const ScrollTrigger = scrollTriggerModule.ScrollTrigger;

  gsap.registerPlugin(ScrollTrigger);

  return {
    gsap,
    ScrollTrigger,
    Lenis: lenisModule.default,
  };
}

/** Load browser animation libraries only after the client has mounted. */
export function loadMotionRuntime(): Promise<MotionRuntime> | null {
  if (typeof window === "undefined") return null;

  runtimePromise ??= createMotionRuntime().catch((error: unknown) => {
    runtimePromise = null;
    throw error;
  });

  return runtimePromise;
}

/** A conservative preference check for client-side animation effects. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Shared defaults for future, opt-in GSAP timelines. */
export const motionDefaults = {
  duration: 0.6,
  ease: "power2.out",
} as const;