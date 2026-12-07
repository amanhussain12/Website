
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";

import gsap from "gsap";
import {
  ScrollTrigger,
} from "gsap/ScrollTrigger";

import Lenis from "lenis";
import Preloader from "./Preloader";

/**
 * Switch this single constant to "cream"
 * to use the light reference-style palette.
 */
const HERO_THEME: "dark-teal" | "cream" =
  "dark-teal";

const TRANSITION_CONFIG = {
  wipeIn: 0.7,
  wipeOut: 0.7,
  menuOpen: 0.9,
  menuDim: 0.5,
};

const navigation = [
  {
    label: "Home",
    href: "/",
    words: ["Think", "Design", "Create"],
    image: "/images/menu/home.webp",
  },
  {
    label: "Works",
    href: "/work",
    words: ["Explore", "Discover", "Experience"],
    image: "/images/menu/works.webp",
  },
  {
    label: "About",
    href: "/about",
    words: ["Passion", "Process", "Purpose"],
    image: "/images/menu/about.webp",
  },
  {
    label: "Contact",
    href: "/contact",
    words: ["Connect", "Collaborate", "Create"],
    image: "/images/menu/contact.webp",
  },
];

type Props = {
  children: ReactNode;
  site: Record<string, any>;
};

export default function SiteShell({
  children,
  site,
}: Props) {
  const path = usePathname();
  const router = useRouter();

  const [menuMounted, setMenuMounted] =
    useState(false);

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [hovered, setHovered] = useState(0);
  useEffect(() => {
  document.body.classList.toggle(
    "hz-menu-is-open",
    menuOpen
  );

  return () => {
    document.body.classList.remove(
      "hz-menu-is-open"
    );
  };
  }, [menuOpen]);

  const menuButtonRef =
    useRef<HTMLButtonElement>(null);

  const menuPanelRef =
    useRef<HTMLDivElement>(null);

  const menuTimelineRef =
    useRef<gsap.core.Timeline | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef(0);
  const cursorRef = useRef<HTMLDivElement>(null);

  const previousPathRef = useRef(path);
  const navigatingRef = useRef(false);

  const availability =
    site.settings?.availability_text ||
    "Open for collaborations and new projects.";

  const contact = site.contact || {};

  // Smooth scroll only outside the home hero.
  useEffect(() => {
    if (path === "/") return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const tick = (time: number) => {
      lenis.raf(time);
      ScrollTrigger.update();

      rafRef.current =
        requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);

      lenis.destroy();
      lenisRef.current = null;
    };
  }, [path]);

  // Reset page position and finish a route wipe.
  useEffect(() => {
    window.scrollTo(0, 0);

    const veil =
      document.querySelector<HTMLElement>(
        ".hz-page-veil"
      );

    if (!veil) return;

    if (
      previousPathRef.current !== path &&
      navigatingRef.current
    ) {
      navigatingRef.current = false;

      gsap.set(veil, {
        yPercent: 0,
      });

      gsap.to(veil, {
        yPercent: -100,
        duration:
          TRANSITION_CONFIG.wipeOut,
        ease: "power3.inOut",
        onComplete: () => {
          gsap.set(veil, {
            yPercent: 100,
          });
        },
      });
    }

    previousPathRef.current = path;
  }, [path]);

  // Header entrance after preloader.
  useEffect(() => {
    const elements =
      document.querySelectorAll(
        ".hz-header-item"
      );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const reveal = () => {
      gsap.fromTo(
        elements,
        {
          opacity: 0,
          y: reducedMotion ? 0 : -12,
        },
        {
          opacity: 1,
          y: 0,
          duration: reducedMotion ? 0.3 : 0.8,
          stagger: reducedMotion ? 0 : 0.12,
          delay: path === "/" ? 1.6 : 0,
          ease: "power3.out",
          overwrite: true,
        }
      );
    };

    if (path !== "/") {
      reveal();
      return;
    }

    gsap.set(elements, {
      opacity: 0,
    });

    window.addEventListener(
      "hz-entrance",
      reveal
    );

    let timer: ReturnType<typeof setTimeout> | null =
      null;

    try {
      if (
        sessionStorage.getItem(
          "hz-preloader-done"
        ) === "1"
      ) {
        timer = setTimeout(reveal, 100);
      }
    } catch {
      // Keep listening for the entrance event.
    }

    return () => {
      if (timer) clearTimeout(timer);

      window.removeEventListener(
        "hz-entrance",
        reveal
      );
    };
  }, [path]);

  // Scroll reveal animations
useEffect(() => {
  const elements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  elements.forEach((element) => {
    observer.observe(element);
  });

  return () => observer.disconnect();
}, [path]);

// Custom cursor movement
useEffect(() => {
  if (!window.matchMedia("(pointer: fine)").matches) {
    return;
  }

  const move = (event: PointerEvent) => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;

    const isInteractive =
      event.target instanceof Element &&
      Boolean(event.target.closest("a, button"));

    cursor.classList.toggle("is-large", isInteractive);
  };

  window.addEventListener("pointermove", move);

  return () => {
    window.removeEventListener("pointermove", move);
  };
}, []);

  // Menu open animation.
  useEffect(() => {
    if (!menuMounted) return;

    const panel = menuPanelRef.current;

    if (!panel) return;

    const dim = document.querySelector(
      ".hz-menu-dim"
    );

    const stage = document.querySelector(
      ".hz-menu-stage"
    );

    const links = panel.querySelectorAll(
      ".hz-menu-link-inner"
    );

    gsap.set(panel, {
      clipPath: "inset(0 0 0 100%)",
    });

    gsap.set(links, {
      yPercent: 115,
    });

    const tl = gsap.timeline({
      paused: true,
    });

    tl.fromTo(
      dim,
      { opacity: 0 },
      {
        opacity: 1,
        duration: TRANSITION_CONFIG.menuDim,
      },
      0
    );

    tl.fromTo(
      stage,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
      },
      0.2
    );

    tl.to(
      panel,
      {
        clipPath: "inset(0 0 0 0%)",
        duration:
          TRANSITION_CONFIG.menuOpen,
        ease: "power4.inOut",
      },
      0
    );

    tl.to(
      links,
      {
        yPercent: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: "power3.out",
      },
      0.45
    );

    menuTimelineRef.current = tl;

    tl.play();

    const focusTimer = window.setTimeout(() => {
      panel.querySelector<HTMLElement>(
        ".hz-menu-link"
      )?.focus();
    }, 450);

    return () => {
      clearTimeout(focusTimer);
      tl.kill();
    };
  }, [menuMounted]);

  // Body scroll lock while menu is open.
  useEffect(() => {
    if (!menuMounted) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();

    return () => {
      document.body.style.overflow =
        previousOverflow;

      lenisRef.current?.start();
    };
  }, [menuMounted]);

  const openMenu = () => {
    if (menuMounted) return;

    const activeIndex = navigation.findIndex(
      (item) => item.href === path
    );

    setHovered(
      activeIndex >= 0 ? activeIndex : 0
    );

    setMenuMounted(true);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    if (!menuMounted) return;

    setMenuOpen(false);

    const tl = menuTimelineRef.current;

    if (!tl) {
      setMenuMounted(false);
      return;
    }

    tl.eventCallback(
      "onReverseComplete",
      () => {
        setMenuMounted(false);
        menuButtonRef.current?.focus();
      }
    );

    tl.reverse();
  };

  // ESC and focus trap.
  useEffect(() => {
    if (!menuMounted) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = menuPanelRef.current;
      if (!panel) return;

      const focusables =
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );

      if (!focusables.length) return;

      const first = focusables[0];
      const last =
        focusables[focusables.length - 1];

      if (
        event.shiftKey &&
        document.activeElement === first
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener(
      "keydown",
      onKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        onKeyDown
      );
    };
  }, [menuMounted]);

// Smooth blurred text reveal when the hovered
// navigation item changes.
useEffect(() => {
  if (!menuMounted) return;

  const words = document.querySelectorAll(
    ".hz-preview-word"
  );

  gsap.fromTo(
    words,
    {
      opacity: 0,
      y: 24,
      filter: "blur(12px)",
    },
    {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      duration: 0.6,
      stagger: 0.07,
      ease: "power3.out",
      overwrite: true,
    }
  );

  return () => {
    gsap.killTweensOf(words);
  };
}, [hovered, menuMounted]);

  const navigate = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    if (href === path) {
      closeMenu();
      return;
    }

    // Menu starts closing before the page wipe.
    if (menuMounted) {
      closeMenu();
    }

    const veil =
      document.querySelector<HTMLElement>(
        ".hz-page-veil"
      );

    if (!veil) {
      router.push(href);
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    navigatingRef.current = true;

    gsap.fromTo(
      veil,
      { yPercent: 100 },
      {
        yPercent: 0,
        duration: reducedMotion
          ? 0.15
          : TRANSITION_CONFIG.wipeIn,
        ease: "power3.inOut",
        onComplete: () => {
          router.push(href);
        },
      }
    );
  };

  const currentPreview = navigation[hovered];

  return (
    <div
      className="hz-site-frame"
      data-theme={HERO_THEME}
    >
      <Preloader settings={site.settings} />

      {/* HEADER — present on every route */}
      <header className="hz-header">
        <div className="hz-header-availability hz-header-item">
          {availability}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className={`hz-menu-button ${
            menuOpen ? "is-open" : ""
          } hz-header-item`}
          onClick={
            menuOpen ? closeMenu : openMenu
          }
          aria-label={
            menuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="hz-navigation"
        >
          <span
            className="hz-hamburger"
            aria-hidden="true"
          >
            <span />
            <span />
          </span>

          <span className="hz-menu-label">
            <span className="hz-menu-label-roll">
              <span>Menu</span>
              <span>Close</span>
            </span>
          </span>
        </button>

        <div className="hz-header-volume hz-header-item">
          Portfolio vol.1
        </div>
      </header>

      <main className="hz-site-main">
        {children}
      </main>

      {/* Existing supporting-page footer */}
      {path !== "/" && (
        <footer className="hz-site-footer">
          <div className="shell">
            <p className="eyebrow teal">
              Have a project in mind?
            </p>

            <Link
              href="/contact"
              onClick={(event) =>
                navigate(event, "/contact")
              }
              className="section-title"
            >
              Let&apos;s work together ↗
            </Link>

            <div className="rule" />

            <div className="hz-footer-meta">
              <a
                href={`mailto:${contact.email}`}
              >
                {contact.email}
              </a>

              <a href={`tel:${contact.phone}`}>
                {contact.phone}
              </a>

              <span>
                © 2026 Huzaifa Nawaz
              </span>
            </div>
          </div>
        </footer>
      )}

      {/* MENU OVERLAY */}
      {menuMounted && (
        <div
          id="hz-navigation"
          className="hz-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio navigation"
        >
          <button
            type="button"
            className="hz-menu-dim"
            aria-label="Close navigation"
            onClick={closeMenu}
          />

          {/* Left stage / preview */}
          <div className="hz-menu-stage">
            <div className="hz-preview-art">
              <img
                src={currentPreview.image}
                alt=""
                aria-hidden="true"
              />
            </div>

            <div
              className="hz-preview-words"
              key={currentPreview.href}
              aria-hidden="true"
            >
              {currentPreview.words.map(
                (word) => (
                  <div
                    key={word}
                    className="hz-preview-mask"
                  >
                    <span className="hz-preview-word">
                      {word}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right slide-in panel */}
          <div
            ref={menuPanelRef}
            className="hz-menu-panel"
          >
            <nav aria-label="Main navigation">
              {navigation.map((item, index) => {
                const active =
                  path === item.href;

                const highlighted =
                  active || hovered === index;

                return (
                  <div
                    className="hz-menu-link-mask"
                    key={item.href}
                  >
                    <Link
                      href={item.href}
                      className={`hz-menu-link ${
                        highlighted
                          ? "is-active"
                          : ""
                      }`}
                      onMouseEnter={() =>
                        setHovered(index)
                      }
                      onFocus={() =>
                        setHovered(index)
                      }
                      onClick={(event) =>
                        navigate(
                          event,
                          item.href
                        )
                      }
                    >
                      <span className="hz-menu-link-inner">
                        <span className="hz-link-first">
                          {item.label.charAt(0)}
                        </span>
                        {item.label.slice(1)}
                      </span>

                      <span
                        className="hz-menu-link-dot"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                );
              })}
            </nav>

            <div className="hz-menu-panel-footer">
              <div className="hz-menu-contact">
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                  >
                    {contact.email}
                  </a>
                )}

                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                  >
                    {contact.phone}
                  </a>
                )}
              </div>

              <div className="hz-menu-social">
                {contact.linkedin && (
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                )}

                <div
                  className="hz-menu-map"
                  aria-hidden="true"
                >
                  {Array.from(
                    { length: 5 },
                    (_, index) => (
                      <span
                        key={index}
                        className={
                          index === hovered
                            ? "is-active"
                            : ""
                        }
                      />
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page transition curtain */}
      <div
      ref={cursorRef}
      className="hz-cursor"
      aria-hidden="true"
    />
      <div
        className="hz-page-veil"
        aria-hidden="true"
      />
    </div>
  );
}
