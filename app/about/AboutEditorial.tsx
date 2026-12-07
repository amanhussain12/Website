
"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  intro?: string;
  email: string;
};

const services = [
  {
    number: "01",
    name: "Social Media Design",
    description:
      "Engaging social posts, visual campaigns and consistent graphics that help brands connect with their audience.",
  },
  {
    number: "02",
    name: "Logo & Brand Identity",
    description:
      "Distinctive logo concepts, brand assets and cohesive visual systems built around each brand's personality.",
  },
  {
    number: "03",
    name: "Photo Manipulation",
    description:
      "Creative composites, realistic retouching, lighting adjustments and carefully crafted photo edits.",
  },
  {
    number: "04",
    name: "Product Retouching",
    description:
      "Clean, polished product imagery for digital stores, advertising and print.",
  },
  {
    number: "05",
    name: "Digital & Streaming Graphics",
    description:
      "Custom digital layouts, streaming overlays, panels, alerts and social-ready visuals.",
  },
  {
    number: "06",
    name: "Custom Design",
    description:
      "Tailored creative solutions for ideas that don't fit into a single category.",
  },
];

const tools = [
  "Photoshop",
  "Illustrator",
  "InDesign",
  "Lightroom",
  "Figma",
  "CapCut",
];

export default function AboutEditorial({
  intro,
  email,
}: Props) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const elements = root.querySelectorAll(
      "[data-about-reveal]"
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      reducedMotion ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToStory = () => {
    document
      .getElementById("hz-about-story")
      ?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "instant"
          : "smooth",
      });
  };

  return (
    <div ref={pageRef} className="hz-about-editorial-content">
      {/* FULL-SCREEN EDITORIAL INTRO */}
      <section
        className="hz-about-opening"
        aria-labelledby="hz-about-name"
      >
        <div className="hz-about-opening-inner">
          <h1
            id="hz-about-name"
            className="hz-about-name"
            data-about-reveal
          >
            <span className="hz-about-name-word">
              <span className="hz-about-initial">H</span>
              uzaifa
            </span>{" "}
            <span className="hz-about-name-word">
              <span className="hz-about-initial">N</span>
              awaz
            </span>
          </h1>

          <div className="hz-about-intro-row">
            <div className="hz-about-intro-copy" data-about-reveal>
              <p>
                A graphic designer based in Karachi,
                Pakistan, working with brands and
                businesses worldwide.
              </p>

              <p>
                I bring{" "}
                <em>ideas, identities</em> and{" "}
                <em>visual stories</em> together
                to create designs that connect,
                communicate and leave an impact.
              </p>
            </div>

            <button
              type="button"
              className="hz-about-scroll"
              onClick={scrollToStory}
              aria-label="Scroll to read my story"
            >
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>

        <span className="hz-about-opening-index">
          01 / ABOUT
        </span>
      </section>

      {/* ABOUT STORY */}
      <section
        className="hz-about-story hz-about-section"
        id="hz-about-story"
      >
        <div className="hz-about-section-heading" data-about-reveal>
          <span className="hz-about-kicker">
            (THE PERSON BEHIND THE WORK)
          </span>
          <h2>
            More than
            <br />
            <em>just visuals.</em>
          </h2>
        </div>

        <div className="hz-about-story-grid">
          <div className="hz-about-story-portrait" data-about-reveal>
            <Image
              src="/images/huzaifa-cutout.png"
              alt="Portrait of Huzaifa Nawaz"
              fill
              sizes="(max-width: 767px) 90vw, 42vw"
              className="hz-about-story-image"
            />
            <span className="hz-about-portrait-caption">
              HUZAIFA NAWAZ / GRAPHIC DESIGNER
            </span>
          </div>

          <div className="hz-about-story-copy" data-about-reveal>
            <p className="hz-about-story-lead">
              I turn creative ideas into
              thoughtful visual experiences.
            </p>

            <p>
              {intro ||
                "I'm Huzaifa Nawaz, a graphic designer with three years of experience creating visual content for businesses and online brands."}
            </p>

            <p>
              My work covers social media graphics,
              brand identities, logo concepts,
              photo editing and digital design.
              Every project is an opportunity to
              combine creativity with clarity.
            </p>

            <p>
              I'm always developing my skills,
              exploring tools and looking for new
              ways to make design more purposeful.
            </p>

            <Link href="/contact" className="hz-about-text-link">
              Let's create something together ↗
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="hz-about-services hz-about-section">
        <div className="hz-about-section-heading" data-about-reveal>
          <span className="hz-about-kicker">
            (MY EXPERTISE)
          </span>
          <h2>
            What I
            <br />
            <em>do best.</em>
          </h2>
        </div>

        <div className="hz-about-service-list">
          {services.map((service) => (
            <article
              key={service.number}
              className="hz-about-service"
              data-about-reveal
            >
              <span className="hz-about-service-number">
                {service.number}
              </span>

              <div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>

              <span
                className="hz-about-service-arrow"
                aria-hidden="true"
              >
                ↗
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="hz-about-experience hz-about-section">
        <div className="hz-about-section-heading" data-about-reveal>
          <span className="hz-about-kicker">
            (MY JOURNEY)
          </span>
          <h2>
            Always
            <br />
            <em>evolving.</em>
          </h2>
        </div>

        <div className="hz-about-timeline" data-about-reveal>
          <div className="hz-about-timeline-item">
            <span>2024 — PRESENT</span>
            <div>
              <h3>Graphic Designer</h3>
              <p>Marketing Consultancy</p>
            </div>
          </div>

          <div className="hz-about-timeline-item">
            <span>2023 — 2024</span>
            <div>
              <h3>Freelance Graphic Designer</h3>
              <p>Independent creative projects</p>
            </div>
          </div>
        </div>
      </section>

      {/* TOOLS */}
      <section className="hz-about-tools hz-about-section">
        <div className="hz-about-section-heading" data-about-reveal>
          <span className="hz-about-kicker">
            (MY CREATIVE TOOLKIT)
          </span>
          <h2>
            Tools of
            <br />
            <em>the trade.</em>
          </h2>
        </div>

        <div className="hz-about-tools-grid">
          {tools.map((tool, index) => (
            <div
              key={tool}
              className="hz-about-tool"
              data-about-reveal
            >
              <span>0{index + 1}</span>
              <strong>{tool}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
