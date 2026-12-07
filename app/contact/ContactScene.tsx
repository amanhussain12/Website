"use client";

import AboutCloudBackground from "../about/AboutCloudBackground";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

type ContactSceneProps = {
  email: string;
  phone: string;
  linkedin: string;
};

const CONTACT_SETTINGS = {
  // Small, smooth response to cursor movement.
  pointerMovement: 12,

  // Display local time for Karachi, Pakistan.
  timeZone: "Asia/Karachi",
};

export default function ContactScene({
  email,
  phone,
  linkedin,
}: ContactSceneProps) {
  const sceneRef = useRef<HTMLElement>(null);
  const [localTime, setLocalTime] = useState("--:--");

  useEffect(() => {
    const updateTime = () => {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: CONTACT_SETTINGS.timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());

      setLocalTime(formatted);
    };

    updateTime();

    const interval = window.setInterval(
      updateTime,
      30000
    );

    return () => window.clearInterval(interval);
  }, []);

  const onPointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      event.pointerType === "touch" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const element = sceneRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();

    const x =
      (event.clientX - rect.left) / rect.width - 0.5;

    const y =
      (event.clientY - rect.top) / rect.height - 0.5;

    element.style.setProperty(
      "--contact-mouse-x",
      `${x * CONTACT_SETTINGS.pointerMovement}px`
    );

    element.style.setProperty(
      "--contact-mouse-y",
      `${y * CONTACT_SETTINGS.pointerMovement}px`
    );
  };

  const onPointerLeave = () => {
    sceneRef.current?.style.setProperty(
      "--contact-mouse-x",
      "0px"
    );

    sceneRef.current?.style.setProperty(
      "--contact-mouse-y",
      "0px"
    );
  };

  const phoneHref = phone.replace(/[^\d+]/g, "");

  return (
    <section
      ref={sceneRef}
      className="hz-contact-page"
      aria-label="Contact Huzaifa Nawaz"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
    <AboutCloudBackground />

      <div className="hz-contact-content">
        <div className="hz-contact-heading-area">
          <h1 className="hz-contact-title">
            <span className="hz-contact-title-line">
              Let&apos;s create{" "}
              <span className="hz-contact-work">
                work
              </span>
            </span>

            <span className="hz-contact-title-line hz-contact-title-line--second">
              that{" "}
              <span className="hz-contact-matters">
                matters
              </span>
            </span>
          </h1>

          <p className="hz-contact-prompt">
            <span>Have an idea?</span>
            <span>Let&apos;s talk about it.</span>
          </p>
        </div>

        <div className="hz-contact-details">
          <div className="hz-contact-detail-row">
            <span className="hz-contact-detail-label">
              Email
            </span>

            <a href={`mailto:${email}`}>
              {email}
            </a>
          </div>

          <div className="hz-contact-detail-row">
            <span className="hz-contact-detail-label">
              Phone
            </span>

            <a href={`tel:${phoneHref}`}>
              {phone}
            </a>
          </div>

          <div className="hz-contact-detail-row">
            <span className="hz-contact-detail-label">
              Social
            </span>

            {linkedin ? (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            ) : (
              <span>—</span>
            )}
          </div>

          <div className="hz-contact-detail-row">
            <span className="hz-contact-detail-label">
              Local time
            </span>

            <div className="hz-contact-clock">
              <time suppressHydrationWarning>
                {localTime}
              </time>

              <span>GMT+5</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
