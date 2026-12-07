
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { usePathname } from "next/navigation";
import gsap from "gsap";

type PreloaderProps = {
  settings: Record<string, any>;
};

const PRELOADER_CONFIG = {
  minimumDuration: 1200,
  progressDuration: 1.65,
  completionDuration: 0.35,
  completionHold: 0.3,
  fragmentOffsets: [60, -35, 28, -55, 32, -24],
};

export default function Preloader({
  settings,
}: PreloaderProps) {
  const pathname = usePathname();

  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const silhouette =
    settings?.preloader_silhouette_image ||
    "/images/huzaifa-silhouette.png";

  const enabled =
    settings?.preloader_enabled !== false;

  const title =
    settings?.preloader_text ||
    "Hello, Welcome to my Portfolio";

  const background =
    settings?.preloader_background ||
    "#1e1e1e";

  useEffect(() => {
    if (pathname !== "/") {
      setVisible(false);
      return;
    }
    
    if (!enabled) {
      setVisible(false);
    
      try {
        sessionStorage.setItem(
          "hz-preloader-done",
          "1"
        );
      } catch {
        // Session storage is optional.
      }
  
      requestAnimationFrame(() => {
        window.dispatchEvent(
          new CustomEvent("hz-entrance")
        );
      });
  
      return;
    }

    let alreadySeen = false;

    try {
      alreadySeen =
        sessionStorage.getItem(
          "hz-preloader-done"
        ) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      setVisible(false);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let startTime = performance.now();

    const tweenState = { value: 0 };

    const slices = root.querySelectorAll(
      ".hz-preloader-slice"
    );

    const line = root.querySelector(
      ".hz-preloader-title-inner"
    );

    const timeline = gsap.timeline({
      paused: true,
    });

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const finish = () => {
      if (disposed || completedRef.current) return;

      completedRef.current = true;

      try {
        sessionStorage.setItem(
          "hz-preloader-done",
          "1"
        );
      } catch {
        // Preloader still completes.
      }

      setProgress(100);
      setVisible(false);

      document.body.style.overflow = "";

      requestAnimationFrame(() => {
        window.dispatchEvent(
          new CustomEvent("hz-entrance")
        );
      });
    };

    const skip = (event: KeyboardEvent) => {
      if (
        performance.now() - startTime < 1000
      ) {
        return;
      }

      if (
        event.key === "Tab" ||
        event.key === "Shift"
      ) {
        return;
      }

      timeline.kill();
      finish();
    };

    window.addEventListener("keydown", skip);

    document.body.style.overflow = "hidden";

    if (reducedMotion) {
      const timeout = window.setTimeout(
        finish,
        500
      );

      return () => {
        disposed = true;
        clearTimeout(timeout);

        window.removeEventListener(
          "keydown",
          skip
        );

        document.body.style.overflow = "";
      };
    }

    gsap.set(slices, {
      opacity: 0,
    });

    gsap.set(line, {
      yPercent: 110,
    });

    slices.forEach((slice, index) => {
      gsap.set(slice, {
        x: PRELOADER_CONFIG.fragmentOffsets[index],
      });
    });

    timeline.to(
      line,
      {
        yPercent: 0,
        duration: 0.9,
        ease: "power4.out",
      },
      0
    );

    timeline.to(
      tweenState,
      {
        value: 94,
        duration:
          PRELOADER_CONFIG.progressDuration,
        ease: "power2.out",
        onUpdate: () => {
          setProgress(
            Math.round(tweenState.value)
          );
        },
      },
      0
    );

    timeline.to(
      slices,
      {
        x: 0,
        opacity: 0.94,
        duration:
          PRELOADER_CONFIG.progressDuration,
        ease: "power3.out",
        stagger: 0,
      },
      0
    );

    timeline.play();

    const loadAssets = async () => {
      const fontReady = document.fonts.ready;

      const loadImage = (url: string) =>
        new Promise<void>((resolve) => {
          const img = new window.Image();

          img.onload = () => resolve();
          img.onerror = () => resolve();

          img.src = url;

          if (img.complete) resolve();
        });

      await Promise.all([
        fontReady,
        loadImage(silhouette),
        loadImage(
          "/images/huzaifa-cutout.png"
        ),
        new Promise<void>((resolve) => {
          setTimeout(
            resolve,
            PRELOADER_CONFIG.minimumDuration
          );
        }),
      ]);

      if (disposed || completedRef.current) return;

      // Never allow the final animation to start
      // before the initial progress tween finishes.
      if (timeline.isActive()) {
        await new Promise<void>((resolve) => {
          const check = () => {
            if (
              disposed ||
              !timeline.isActive()
            ) {
              resolve();
            } else {
              requestAnimationFrame(check);
            }
          };

          check();
        });
      }

      if (disposed || completedRef.current) return;

      gsap.to(tweenState, {
        value: 100,
        duration:
          PRELOADER_CONFIG.completionDuration,
        ease: "power2.out",
        onUpdate: () => {
          setProgress(
            Math.round(tweenState.value)
          );
        },
        onComplete: () => {
          gsap.delayedCall(
            PRELOADER_CONFIG.completionHold,
            finish
          );
        },
      });
    };

    void loadAssets();

    return () => {
      disposed = true;

      timeline.kill();

      gsap.killTweensOf(tweenState);

      window.removeEventListener(
        "keydown",
        skip
      );

      document.body.style.overflow = "";
    };
  }, [pathname, enabled, silhouette]);

  if (!visible || pathname !== "/" || !enabled) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      className="hz-preloader"
      style={{ background }}
      role="status"
      aria-label="Loading portfolio"
    >
      <div
        className="hz-preloader-art"
        aria-hidden="true"
      >
        {Array.from({ length: 6 }, (_, index) => {
          const start = (index / 6) * 100;
          const end = ((index + 1) / 6) * 100;

          return (
            <img
              key={index}
              src={silhouette}
              alt=""
              className="hz-preloader-slice"
              style={{
                clipPath: `inset(${start}% 0 ${
                  100 - end
                }% 0)`,
              }}
            />
          );
        })}
      </div>

      <div className="hz-preloader-content">
        <div className="hz-preloader-title">
          <span className="hz-preloader-title-inner">
            {title}
          </span>
        </div>

        <div className="hz-preloader-progress">
          <div className="hz-preloader-track">
            <span
              className="hz-preloader-fill"
              style={{
                transform: `scaleX(${progress / 100})`,
              }}
            />
          </div>

          <span
            className="hz-preloader-percentage"
            aria-live="polite"
            aria-atomic="true"
          >
            {progress}%
          </span>
        </div>
      </div>
    </div>
  );
}
