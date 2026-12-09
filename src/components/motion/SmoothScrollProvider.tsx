import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import "lenis/dist/lenis.css";
import {
  loadMotionRuntime,
  prefersReducedMotion,
  type MotionRuntime,
} from "@/lib/motion";

type LenisInstance = InstanceType<MotionRuntime["Lenis"]>;

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const runtimeRef = useRef<MotionRuntime | null>(null);
  const lenisRef = useRef<LenisInstance | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let setupVersion = 0;
    let destroyScroller = () => {};

    const setup = async () => {
      const version = ++setupVersion;
      destroyScroller();
      destroyScroller = () => {};
      runtimeRef.current = null;
      lenisRef.current = null;

      if (prefersReducedMotion()) return;

      try {
        const runtimePromise = loadMotionRuntime();
        if (!runtimePromise) return;
        const runtime = await runtimePromise;

        if (disposed || version !== setupVersion || preference.matches) return;

        const lenis = new runtime.Lenis({
          autoRaf: false,
          respectReducedMotion: true,
          syncTouch: false,
        });
        const updateScrollTrigger = () => runtime.ScrollTrigger.update();
        const tickLenis = (time: number) => lenis.raf(time * 1000);

        lenis.on("scroll", updateScrollTrigger);
        runtime.gsap.ticker.add(tickLenis);
        runtime.gsap.ticker.lagSmoothing(0);

        runtimeRef.current = runtime;
        lenisRef.current = lenis;

        destroyScroller = () => {
          runtime.gsap.ticker.remove(tickLenis);
          lenis.destroy();
          runtimeRef.current = null;
          lenisRef.current = null;
        };

        runtime.ScrollTrigger.refresh();
      } catch (error) {
        if (!disposed) {
          console.error("SAFARI motion foundation failed to initialize.", error);
        }
      }
    };

    const handlePreferenceChange = () => {
      void setup();
    };

    void setup();
    preference.addEventListener("change", handlePreferenceChange);

    return () => {
      disposed = true;
      setupVersion += 1;
      preference.removeEventListener("change", handlePreferenceChange);
      destroyScroller();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    lenisRef.current?.reset();
    const refreshFrame = window.requestAnimationFrame(() => {
      runtimeRef.current?.ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(refreshFrame);
  }, [location.pathname]);

  return <>{children}</>;
}