
"use client";

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import type { WorkProject } from "@/lib/work-gallery";

type Props = {
  project: WorkProject;
  onClose: () => void;
};

export default function ShowcasePopup({
  project,
  onClose,
}: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const images = Array.from(
    new Set([
      ...(project.cover ? [project.cover] : []),
      ...(project.gallery ?? []),
    ])
  );

  const pdf =
    project.file && /\.pdf(?:\?|$)/i.test(project.file)
      ? project.file
      : null;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    scrollRef.current?.scrollTo(0, 0);
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }

      if (event.key !== "Tab") return;

      const elements = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], iframe, [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );

      if (!elements.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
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

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  const handleBackdropClick = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div
      className="hz-sp-overlay"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={panelRef}
        className="hz-sp-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="hz-sp-header">
          <div className="hz-sp-header-info">
            <span>HUZAIFA NAWAZ / SELECTED WORK</span>
            <span className="hz-sp-header-category">
              {project.category}
            </span>
          </div>

          <button
            ref={closeRef}
            type="button"
            className="hz-sp-close"
            onClick={onClose}
            aria-label="Close showcase"
          >
            ×
          </button>
        </header>

        <div ref={scrollRef} className="hz-sp-scroll">
          <div className="hz-sp-intro">
            <p className="hz-sp-eyebrow">
              DESIGN / VISUAL EXPLORATION
            </p>

            <h2 id={titleId}>{project.title}</h2>

            <div className="hz-sp-intro-details">
              <p>
                A selection of creative work, visual
                explorations and thoughtful design.
              </p>

              <span>
                {images.length > 0
                  ? `${String(images.length).padStart(2, "0")} VISUALS`
                  : pdf
                    ? "PDF PRESENTATION"
                    : "PROJECT PREVIEW"}
              </span>
            </div>
          </div>

          {images.length > 0 ? (
            <div className="hz-sp-gallery">
              {images.map((src, index) => (
                <figure className="hz-sp-figure" key={src}>
                  <div className="hz-sp-image-container">
                    <img
                      src={src}
                      alt={`${project.title} — design ${index + 1}`}
                      loading={index === 0 ? "eager" : "lazy"}
                      draggable={false}
                    />
                  </div>

                  <figcaption>
                    <span>
                      {String(index + 1).padStart(2, "0")}
                      {" / "}
                      {String(images.length).padStart(2, "0")}
                    </span>
                    <span>{project.category}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : pdf ? (
            <div className="hz-sp-pdf">
              <iframe
                src={`${pdf}#toolbar=0`}
                title={`${project.title} PDF preview`}
              />
            </div>
          ) : (
            <div className="hz-sp-placeholder">
              <h3>{project.title}</h3>
              <p>Project artwork coming soon.</p>
            </div>
          )}

          <div className="hz-sp-end">
            <span>END OF SELECTED WORK</span>
            <button type="button" onClick={onClose}>
              Back to gallery ↗
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
