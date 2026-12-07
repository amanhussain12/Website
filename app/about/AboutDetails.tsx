
"use client";

import { useState } from "react";

type Service = {
  id?: string | number;
  title: string;
  bullets?: string[];
};

type Stat = {
  id?: string | number;
  number: string | number;
  suffix?: string;
  label: string;
};

type Testimonial = {
  id?: string | number;
  name: string;
  role?: string;
  quote: string;
};

type Props = {
  story: string;
  intro: string;
  services: Service[];
  stats: Stat[];
  testimonials: Testimonial[];
};

export default function AboutDetails({
  story,
  intro,
  services,
  stats,
  testimonials,
}: Props) {
  const [openService, setOpenService] = useState<
    number | null
  >(0);

  const [activeTestimonial, setActiveTestimonial] =
    useState(0);

  const changeTestimonial = (direction: number) => {
    if (!testimonials.length) return;

    setActiveTestimonial((previous) =>
      (previous + direction + testimonials.length) %
      testimonials.length
    );
  };

  return (
    <>
      {/* STORY */}
      {story && (
        <section className="hz-about-story">
          <div className="hz-about-container">
            <div className="hz-about-story-grid">
              <div>
                <p className="hz-about-kicker">
                  01 / MY STORY
                </p>

                <h2 className="hz-about-section-title">
                  Design with
                  <br />
                  <em>purpose.</em>
                </h2>
              </div>

              <div className="hz-about-story-copy">
                <p>{story}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* STATS */}
      {stats.length > 0 && (
        <section className="hz-about-stats-section">
          <div className="hz-about-container">
            <div className="hz-about-stats">
              {stats.map((stat, index) => (
                <div
                  className="hz-about-stat"
                  key={stat.id ?? index}
                >
                  <strong>
                    {stat.number}
                    {stat.suffix || ""}
                  </strong>

                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SERVICES */}
      <section className="hz-about-services">
        <div className="hz-about-container">
          <div className="hz-about-services-heading">
            <p className="hz-about-kicker">
              02 / WHAT I DO
            </p>

            <h2 className="hz-about-section-title">
              What I can
              <br />
              <em>do for you.</em>
            </h2>

            {intro && (
              <p className="hz-about-services-intro">
                {intro}
              </p>
            )}
          </div>

          <div className="hz-about-service-list">
            {services.map((service, index) => {
              const isOpen = openService === index;

              return (
                <div
                  className="hz-about-service"
                  key={service.id ?? index}
                >
                  <button
                    type="button"
                    className="hz-about-service-button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenService(
                        isOpen ? null : index
                      )
                    }
                  >
                    <span className="hz-about-service-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="hz-about-service-name">
                      {service.title}
                    </span>

                    <span
                      className="hz-about-service-toggle"
                      aria-hidden="true"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>

                  {isOpen &&
                    Boolean(service.bullets?.length) && (
                      <div className="hz-about-service-panel">
                        <ul>
                          {service.bullets?.map(
                            (bullet, bulletIndex) => (
                              <li key={bulletIndex}>
                                {bullet}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="hz-about-testimonials">
          <div className="hz-about-container">
            <p className="hz-about-kicker">
              03 / WORDS FROM CLIENTS
            </p>

            <h2 className="hz-about-section-title">
              What my
              <br />
              <em>clients say.</em>
            </h2>

            <div className="hz-about-testimonial-layout">
              <div
                className="hz-about-testimonial-content"
                aria-live="polite"
              >
                <blockquote>
                  “{testimonials[activeTestimonial]?.quote}”
                </blockquote>

                <div className="hz-about-testimonial-author">
                  <strong>
                    {testimonials[activeTestimonial]?.name}
                  </strong>

                  {testimonials[activeTestimonial]?.role && (
                    <span>
                      {
                        testimonials[activeTestimonial]
                          ?.role
                      }
                    </span>
                  )}
                </div>
              </div>

              <div className="hz-about-testimonial-controls">
                <button
                  type="button"
                  onClick={() => changeTestimonial(-1)}
                  aria-label="Previous testimonial"
                >
                  ←
                </button>

                <button
                  type="button"
                  onClick={() => changeTestimonial(1)}
                  aria-label="Next testimonial"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
