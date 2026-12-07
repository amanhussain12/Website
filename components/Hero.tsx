"use client";
import AboutCloudBackground from "../app/about/AboutCloudBackground";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import "./BoldHero.css";

const Ripple = dynamic(
  () => import("./Ripple"),
  { ssr: false }
);

const PORTRAIT_INK_OVERLAY = true;
// Default is a solid black silhouette. Switch to "photo" in admin once configured.
const BOLD_PORTRAIT: "silhouette" | "photo" = "silhouette";
const BOLD_MOTION = {
  perspective: 1200,
  damping: 0.06,
  background: 8,
  text: 14,
  portrait: 22,
  tiltDegrees: 2.5,
};

type Mode = "fine" | "bold";

type HeroProps = {
  hero: Record<string, any>;
  contact: Record<string, any>;
};

function SplitName({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);

  return (
    <>
      {words.map((word, index) => (
        <span className="hz-name-word" key={index}>
          <span className="hz-name-inner">
            <span className="hz-initial">
              {word.charAt(0)}
            </span>
            <span className="hz-name-rest">
              {word.slice(1)}
            </span>
          </span>
        </span>
      ))}
    </>
  );
}

export default function Hero({
  hero,
  contact,
}: HeroProps) {
  const [mode, setMode] = useState<Mode>("fine");

  const rootRef = useRef<HTMLElement>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);

  const bottomWordRef = useRef<HTMLSpanElement>(null);
  const bottomMeasureRef = useRef<HTMLDivElement>(null);

  const didEnter = useRef(false);
  const switchingRef = useRef(false);
  const modeRef = useRef<Mode>("fine");
  const pointerRef = useRef({ x: 0, y: 0, currentX: 0, currentY: 0 });

  const rawName =
    hero.small_name || "Huzaifa Nawaz";

  const displayName = String(rawName)
    .toLowerCase()
    .split(/\s+/)
    .map((part: string) =>
      part.charAt(0).toUpperCase() + part.slice(1)
    )
    .join(" ");

  const description =
    hero.description ||
    "Just a designer turning complex ideas into clear identities, thoughtful layouts and impactful visuals.";

  const location =
    hero.bold_location ||
    "Based in Karachi, Pakistan, working with clients worldwide.";

  const origin =
    hero.bold_origin || "From Pakistan with Love.";

  const portrait =
    hero.cutout_image ||
    "/images/huzaifa-cutout.png";

  const boldFirst =
    hero.bold_word_left ||
    hero.bold_left_word ||
    "GRAPHIC";

  const boldSecond =
    hero.bold_word_right ||
    hero.bold_right_word ||
    "DESIGN";

  const boldBottom =
    hero.bold_word_bottom ||
    hero.bold_bottom_word ||
    "BRAND IDENTITY";

  const boldPortraitMode =
    hero.bold_portrait_mode === "photo" ||
    hero.bold_portrait_mode === "silhouette"
      ? hero.bold_portrait_mode
      : BOLD_PORTRAIT;

  const boldPortrait =
    boldPortraitMode === "photo"
      ? portrait
      : "/images/huzaifa-silhouette.png";

  const inkEnabled =
    hero.portrait_ink_overlay ??
    PORTRAIT_INK_OVERLAY;

  // Restore user preference.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("hz-mode");

      const next = saved === "bold" ? "bold" : "fine";
      modeRef.current = next;
      setMode(next);
    } catch {
      modeRef.current = "fine";
      setMode("fine");
    }
  }, []);

  // Separate CSS translate/rotate properties preserve GSAP entrance transforms.
  // Disabled for touch pointers and reduced motion.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

    let raf = 0;
    const target = pointerRef.current;
    const move = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - 0.5) * 2));
      target.y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - 0.5) * 2));
    };
    const leave = () => {
      target.x = 0;
      target.y = 0;
    };
    const tick = () => {
      target.currentX += (target.x - target.currentX) * BOLD_MOTION.damping;
      target.currentY += (target.y - target.currentY) * BOLD_MOTION.damping;
      root.style.setProperty("--hz-depth-x", `${target.currentX}`);
      root.style.setProperty("--hz-depth-y", `${target.currentY}`);
      raf = requestAnimationFrame(tick);
    };
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.style.removeProperty("--hz-depth-x");
      root.style.removeProperty("--hz-depth-y");
    };
  }, []);

  // Width-fit the bottom brutalist lettering.
  useEffect(() => {
    const container = bottomMeasureRef.current;
    const word = bottomWordRef.current;

    if (!container || !word) return;

    const fit = () => {
      word.style.transform = "scaleX(1)";

      const available = container.clientWidth;
      const natural = word.scrollWidth;

      if (natural > 0 && available > 0) {
        word.style.transform = `scaleX(${
          available / natural
        })`;
      }
    };

    const observer = new ResizeObserver(fit);
    observer.observe(container);

    fit();

    return () => observer.disconnect();
  }, [mode, boldBottom]);

  const dispatchBloom = useCallback(
    (top: number, bottom: number) => {
      const root = rootRef.current;

      if (root) {
        root.style.setProperty(
          "--hz-bloom-top",
          String(top)
        );

        root.style.setProperty(
            "--hz-bloom-bottom",
            String(bottom)
        );

        root.style.setProperty(
            "--hz-top-radius",
            `${top * 180}vmax`
        );

        root.style.setProperty(
            "--hz-bottom-radius",
            `${bottom * 180}vmax`
        );
      }

      window.dispatchEvent(
        new CustomEvent("hz-ink-bloom", {
          detail: { top, bottom },
        })
      );
    },
    []
  );

  // Editorial ink reveal: cloud bloom, bottom-up portrait reveal,
  // horizontal name wipe, then supporting text. Final layout is unchanged.
  const enter = useCallback(
    (short = false) => {
      const root = rootRef.current;
      if (!root || didEnter.current) return;

      didEnter.current = true;
      introRef.current?.kill();
      root.classList.add("hz-entering");
      root.classList.remove("hz-entered");

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const portrait = root.querySelector<HTMLElement>(".hz-portrait-image");
      const nameWords = root.querySelectorAll<HTMLElement>(".hz-name-inner");
      const paragraphs = root.querySelectorAll<HTMLElement>(".hz-fine-copy p");
      const extras = root.querySelectorAll<HTMLElement>(".hz-intro-item");
      const boldWords = root.querySelectorAll<HTMLElement>(".hz-bold-words span");
      const boldInfo = root.querySelectorAll<HTMLElement>(".hz-bold-info > *");
      const boldBottom = root.querySelector<HTMLElement>(".hz-bold-bottom");
      const isBold = root.dataset.mode === "bold";

      const all = [
        portrait,
        ...Array.from(nameWords),
        ...Array.from(paragraphs),
        ...Array.from(extras),
        ...Array.from(boldWords),
        ...Array.from(boldInfo),
        boldBottom,
      ].filter((el): el is HTMLElement => el !== null);

      const finish = () => {
        dispatchBloom(1, 1);
        // Reset temporary effects without changing the finished design.
        gsap.set(portrait, {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          filter: "none",
        });
        gsap.set(nameWords, {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
        });
        root.classList.remove("hz-entering");
        root.classList.add("hz-entered");
      };

      if (reducedMotion) {
        gsap.set(all, {
          opacity: 1,
          y: 0,
          yPercent: 0,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          filter: "none",
        });
        finish();
        return;
      }

      // Returning visitors normally see a shorter entrance.
      // ?replay=1 forces the full sequence without changing session storage.
      const speed = short ? 0.7 : 1;
      const bloom = { top: 0, bottom: 0 };
      dispatchBloom(0, 0);

      gsap.set(portrait, {
        opacity: 1,
        yPercent: 5,
        scale: 1.025,
        clipPath: "inset(100% 0% 0% 0%)",
        transformOrigin: "center bottom",
      });
      gsap.set(nameWords, {
        opacity: 1,
        y: 12,
        clipPath: "inset(0% 100% 0% 0%)",
      });
      gsap.set(paragraphs, { opacity: 0, y: 18 });
      gsap.set(extras, { opacity: 0, y: 14 });
      gsap.set(boldWords, {
        opacity: 1,
        clipPath: "inset(0% 100% 0% 0%)",
        y: 12,
      });
      gsap.set(boldInfo, { opacity: 0, y: 16 });
      gsap.set(boldBottom, { opacity: 0, y: 24 });

      const tl = gsap.timeline({ onComplete: finish });

      // Clouds bloom from opposite corners (distinct from a smoke fade).
      tl.to(
        bloom,
        {
          top: 1,
          duration: 2.1 * speed,
          ease: "power3.inOut",
          onUpdate: () => dispatchBloom(bloom.top, bloom.bottom),
        },
        0.05 * speed
      );
      tl.to(
        bloom,
        {
          bottom: 1,
          duration: 2.2 * speed,
          ease: "power3.inOut",
          onUpdate: () => dispatchBloom(bloom.top, bloom.bottom),
        },
        0.26 * speed
      );

      // Portrait is uncovered from the bottom, not simply faded in.
      tl.to(
        portrait,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          yPercent: 0,
          scale: 1,
          duration: 1.65 * speed,
          ease: "power3.inOut",
        },
        0.65 * speed
      );

      if (isBold) {
        tl.to(
          boldWords,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 1.05 * speed,
            stagger: 0.17 * speed,
            ease: "power4.out",
          },
          1.03 * speed
        );
        tl.to(
          boldInfo,
          {
            opacity: 1,
            y: 0,
            duration: 0.8 * speed,
            stagger: 0.1 * speed,
            ease: "power3.out",
          },
          1.4 * speed
        );
        tl.to(
          boldBottom,
          { opacity: 1, y: 0, duration: 1.0 * speed, ease: "power3.out" },
          1.55 * speed
        );
      } else {
        // The two name words are unveiled left-to-right in sequence.
        tl.to(
          nameWords,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 1.1 * speed,
            stagger: 0.19 * speed,
            ease: "power4.inOut",
          },
          1.02 * speed
        );
        tl.to(
          paragraphs,
          {
            opacity: 1,
            y: 0,
            duration: 0.9 * speed,
            stagger: 0.17 * speed,
            ease: "power3.out",
          },
          1.48 * speed
        );
        tl.to(
          extras,
          {
            opacity: 1,
            y: 0,
            duration: 0.85 * speed,
            stagger: 0.12 * speed,
            ease: "power3.out",
          },
          1.82 * speed
        );
      }

      introRef.current = tl;
    },
    [dispatchBloom]
  );

  // First load waits for the preloader.
  // Subsequent home visits use the short sequence.
  useEffect(() => {
    const handleEntrance = () => enter(false);

    window.addEventListener(
      "hz-entrance",
      handleEntrance
    );

    let seen = false;

    try {
      seen =
        sessionStorage.getItem(
          "hz-preloader-done"
        ) === "1";
    } catch {
      seen = false;
    }

    let timer: ReturnType<typeof setTimeout> | null =
      null;

    if (seen) {
      const forceFullReplay = new URLSearchParams(
        window.location.search
      ).get("replay") === "1";

      timer = setTimeout(() => enter(!forceFullReplay), 100);
    }

    return () => {
      if (timer) clearTimeout(timer);

      window.removeEventListener(
        "hz-entrance",
        handleEntrance
      );

      introRef.current?.kill();
    };
  }, [enter]);

  // Layered cream/teal wipe with masked words, line drawing and portrait rise.
  // Keep both editorial and brutal panels mounted; the veil covers the swap.
  const switchMode = (next: Mode) => {
    if (switchingRef.current || next === modeRef.current) return;
    const root = rootRef.current;
    const wipe = root?.querySelector<HTMLElement>(".hz-mode-wipe");
    if (!root || !wipe) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previous = modeRef.current;
    const save = () => {
      modeRef.current = next;
      setMode(next);
      try { localStorage.setItem("hz-mode", next); } catch { /* optional */ }
    };

    if (reducedMotion) { save(); return; }
    switchingRef.current = true;
    root.classList.add("hz-mode-changing");

    const fineOut = root.querySelectorAll(".hz-fine-name, .hz-fine-copy p, .hz-intro-item");
    const finePortrait = root.querySelector(".hz-portrait-image");
    const brutalTop = root.querySelectorAll('[data-brutal-role="frame-top"]');
    const brutalBody = root.querySelectorAll('[data-brutal-role="label-id"], [data-brutal-role="label-body"], [data-brutal-role="label-action"]');
    const brutalSubject = root.querySelector('[data-brutal-role="subject"]');
    const brutalBottom = root.querySelector('[data-brutal-role="frame-bottom"]');
    const connector = root.querySelector('[data-brutal-role="connector"]');

    gsap.set(wipe, {
      backgroundColor: next === "bold" ? "#fefff8" : "#050b0d",
      transformOrigin: "bottom center",
      scaleY: 0,
      visibility: "visible",
    });

    const tl = gsap.timeline({
      onComplete: () => {
        switchingRef.current = false;
        root.classList.remove("hz-mode-changing");
        gsap.set(wipe, { scaleY: 0, visibility: "hidden" });
        gsap.set([...Array.from(fineOut), finePortrait].filter(Boolean), {
          clearProps: "opacity,transform,filter",
        });
      },
    });

    if (previous === "fine") {
      tl.to(fineOut, { opacity: 0, y: 30, filter: "blur(9px)", duration: 0.55, stagger: 0.025, ease: "power2.in" }, 0);
      tl.to(finePortrait, { opacity: 0, yPercent: 8, duration: 0.6, ease: "power2.in" }, 0);
      tl.to(root.querySelectorAll(".hz-ink-canvas, .hz-ink-fallback"), {
        opacity: 0, scale: 1.1, duration: 0.65,
      }, 0);
    } else {
      tl.to([...Array.from(brutalTop), ...Array.from(brutalBody), brutalSubject, brutalBottom].filter(Boolean), {
        opacity: 0, y: 35, filter: "blur(8px)", duration: 0.5,
        stagger: 0.015, ease: "power2.in",
      }, 0);
    }

    tl.to(wipe, { scaleY: 1, duration: 0.8, ease: "power4.inOut" }, 0.2);
    tl.call(() => {
      save();
      // Reset both outgoing and incoming content while the full-screen veil covers them.
      gsap.set([...Array.from(fineOut), finePortrait].filter(Boolean), {
        opacity: 1, y: 0, yPercent: 0, filter: "blur(0px)",
      });
      gsap.set(root.querySelectorAll(".hz-ink-canvas, .hz-ink-fallback"), {
        clearProps: "all",
      });
      gsap.set(wipe, { transformOrigin: "top center" });
      if (next === "bold") {
        gsap.set(brutalTop, { yPercent: 105, opacity: 1, filter: "blur(0px)" });
        gsap.set(brutalBody, { yPercent: 105, opacity: 1, filter: "blur(0px)" });
        gsap.set(brutalSubject, { yPercent: 8, opacity: 0, filter: "blur(0px)" });
        gsap.set(brutalBottom, { yPercent: 105, opacity: 1, filter: "blur(0px)" });
        gsap.set(connector, { scaleX: 0, transformOrigin: "left center" });
      } else {
        gsap.set(root.querySelectorAll(".hz-name-inner, .hz-fine-copy p, .hz-intro-item"), {
          opacity: 0, y: 18, filter: "blur(7px)",
        });
        gsap.set(finePortrait, { opacity: 0, yPercent: 7 });
      }
    }, undefined, 0.99);
    tl.to(wipe, { scaleY: 0, duration: 0.75, ease: "power4.inOut" }, 1.02);

    if (next === "bold") {
      tl.to(brutalTop, { yPercent: 0, duration: 0.95, stagger: 0.08, ease: "power4.out" }, 1.02);
      tl.to(brutalBottom, { yPercent: 0, duration: 0.95, ease: "power4.out" }, 1.08);
      tl.to(connector, { scaleX: 1, duration: 0.85, ease: "power3.out" }, 1.08);
      tl.to(brutalSubject, { yPercent: 0, opacity: 1, duration: 1.0, ease: "power3.out" }, 1.12);
      tl.to(brutalBody, { yPercent: 0, duration: 0.85, stagger: 0.06, ease: "power3.out" }, 1.15);
    } else {
      const fineIn = root.querySelectorAll(".hz-name-inner, .hz-fine-copy p, .hz-intro-item");
      tl.to(finePortrait, { opacity: 1, yPercent: 0, duration: 1.0, ease: "power3.out" }, 1.04);
      tl.to(fineIn, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.06, ease: "power3.out" }, 1.1);
    }
  };

  const socialLinks = [
    {
      label: "LinkedIn",
      href: contact.linkedin,
    },
    {
      label: contact.phone,
      href: contact.phone
        ? `tel:${contact.phone}`
        : undefined,
    },
    {
      label: contact.email,
      href: contact.email
        ? `mailto:${contact.email}`
        : undefined,
    },
  ].filter(
    (link): link is { label: string; href: string } =>
      Boolean(link.label && link.href)
  );

  return (
    <section
      ref={rootRef}
      className="hz-hero"
      data-mode={mode}
      aria-label="Huzaifa Nawaz portfolio introduction"
    >
      <div
        className="hz-ink-fallback"
        aria-hidden="true"
      />

      {mode === "fine" && (
        <div className="hz-home-contact-cloud">
          <AboutCloudBackground />
        </div>
      )}
      
      {mode === "bold" && <Ripple />}

      {/* Ink bloom stays behind photo and text. */}
      <div
        className="hz-ink-shade"
        aria-hidden="true"
      />

      {/* FINE PANEL */}
      <div
        className="hz-fine-panel"
        aria-hidden={mode !== "fine"}
      >
        <div className="hz-fine-content">
          <h1 className="hz-fine-name">
            <SplitName name={displayName} />
          </h1>

          <div className="hz-fine-copy">
            <p>{description}</p>
            <p>{location}</p>
          </div>
        </div>
      </div>

      {/* BOLD PANEL */}
      <div
        className="hz-bold-panel"
        aria-hidden={mode !== "bold"}
      >
        <div className="hz-bold-top">
          <div className="hz-bold-words">
            <div className="hz-bold-reveal-mask hz-bold-left">
              <span data-brutal-reveal data-brutal-role="frame-top">{boldFirst}</span>
            </div>
            <div className="hz-bold-reveal-mask hz-bold-right">
              <span data-brutal-reveal data-brutal-role="frame-top">{boldSecond}</span>
            </div>
          </div>

          <div className="hz-bold-info">
            <div className="hz-bold-reveal-mask"><h2 data-brutal-reveal data-brutal-role="label-id">{displayName}</h2></div>
            <div className="hz-bold-reveal-mask"><p className="hz-bold-description" data-brutal-reveal data-brutal-role="label-body">{description}</p></div>
            <div className="hz-bold-reveal-mask"><p className="hz-bold-location" data-brutal-reveal data-brutal-role="label-body">{location}</p></div>
            <div className="hz-bold-reveal-mask"><span className="hz-bold-origin" data-brutal-reveal data-brutal-role="label-action">{origin}</span></div>

            <Link
              href="/contact"
              className="hz-bold-cta"
            >
              <span className="hz-bold-reveal-mask"><span className="hz-roll" data-brutal-reveal data-brutal-role="label-action">
                {hero.bold_cta || "Let's Work Together!"}
              </span></span>
            </Link>

            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hz-bold-contact"
                target={
                  link.label === "LinkedIn"
                    ? "_blank"
                    : undefined
                }
                rel={
                  link.label === "LinkedIn"
                    ? "noreferrer"
                    : undefined
                }
              >
                <span className="hz-bold-reveal-mask"><span className="hz-roll" data-brutal-reveal data-brutal-role="label-action">{link.label}</span></span>
              </a>
            ))}
          </div>
        </div>

        <div className="hz-bold-subject" data-brutal-reveal data-brutal-role="subject" aria-hidden="true">
          <Image src={boldPortrait} alt="" width={1122} height={1402} priority
            className={boldPortraitMode === "silhouette" ? "hz-bold-silhouette" : "hz-bold-photo"} />
        </div>

        {/* Black connector — separate layer */}
        <span
          className="hz-bold-connector"
          data-brutal-role="connector"
          aria-hidden="true"
        />
                  
        {/* Bottom text — difference blending */}
        <div
          className="hz-bold-bottom"
          data-brutal-reveal
          data-brutal-role="frame-bottom"
        >
          <div
            className="hz-fit-container"
            ref={bottomMeasureRef}
          >
            <div className="hz-bottom-mask">
              <span
                ref={bottomWordRef}
                className="hz-bold-bottom-word"
              >
                {boldBottom}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Shared portrait */}
      <div className="hz-portrait-stage">
        <div className="hz-portrait-image">
          <Image
            src={portrait}
            alt="Huzaifa Nawaz"
            priority
            width={1122}
            height={1402}
            sizes="(max-width: 767px) 74vw, 48vw"
            className="hz-portrait"
          />

          {inkEnabled && (
            <div
              className="hz-portrait-ink"
              aria-hidden="true"
              style={{
                WebkitMaskImage: `url("${portrait}")`,
                maskImage: `url("${portrait}")`,
              }}
            />
          )}
        </div>
      </div>

      {/* Fine mode footer */}
      <div className="hz-fine-bottom">
        <span className="hz-origin hz-intro-item">
          {origin}
        </span>

        <div className="hz-fine-bottom-right">
          <div className="hz-socials hz-intro-item">
            {socialLinks.map((link) => (
              <a
                href={link.href}
                key={link.label}
                target={
                  link.label === "LinkedIn"
                    ? "_blank"
                    : undefined
                }
                rel={
                  link.label === "LinkedIn"
                    ? "noreferrer"
                    : undefined
                }
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Always-visible layout switch */}
      <div
        className="hz-layout-switch"
        aria-label="Portfolio layout selector"
      >
        <span>Layout:</span>

        <button
          type="button"
          onClick={() => switchMode("fine")}
          aria-pressed={mode === "fine"}
        >
          <span className="hz-roll">Fine</span>
        </button>

        <span>/</span>

        <button
          type="button"
          onClick={() => switchMode("bold")}
          aria-pressed={mode === "bold"}
        >
          <span className="hz-roll">Bold</span>
        </button>
      </div>

      <div className="hz-bold-breath-light" aria-hidden="true" />
      <div
        className="hz-mode-wipe"
        aria-hidden="true"
      />
    </section>
  );
}
