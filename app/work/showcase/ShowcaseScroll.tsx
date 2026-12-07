
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type WheelEvent,
} from "react";

type Props = {
  children: ReactNode;
  title: string;
  pageCount: number;
};

export default function ShowcaseScroll({
  children,
  title,
  pageCount,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pageHeight, setPageHeight] = useState(550);

useEffect(() => {
  const container = scrollRef.current;
  if (!container) return;

  const updateHeight = () => {
    setPageHeight(container.clientHeight);
  };

  updateHeight();

  const observer = new ResizeObserver(updateHeight);
  observer.observe(container);

  return () => observer.disconnect();
}, []);
  const [currentPage, setCurrentPage] = useState(0);

  const total = Math.max(1, pageCount);

  const getPages = useCallback(() => {
    return Array.from(
      scrollRef.current?.querySelectorAll<HTMLElement>(
        ".hz-showcase-scroll-page"
      ) ?? []
    );
  }, []);

  const updateProgress = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const pages = getPages();
    if (!pages.length) return;

    const viewportCenter =
      container.getBoundingClientRect().top +
      container.clientHeight * 0.45;

    let nearestIndex = 0;
    let nearestDistance = Infinity;

    pages.forEach((page, index) => {
      const rect = page.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const distance = Math.abs(center - viewportCenter);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    setCurrentPage(nearestIndex);
  }, [getPages]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(frame);
  }, [children, updateProgress]);

  const goToPage = (index: number) => {
    const container = scrollRef.current;
    const pages = getPages();

    if (!container || !pages.length) return;

    const targetIndex = Math.max(
      0,
      Math.min(index, pages.length - 1)
    );

    const target = pages[targetIndex];
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    container.scrollTo({
      top:
        container.scrollTop +
        targetRect.top -
        containerRect.top,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });

    setCurrentPage(targetIndex);
  };

  const handleWheel = (
    event: WheelEvent<HTMLDivElement>
  ) => {
    // Prevent parent scroll listeners from receiving
    // wheel events. Native scrolling remains enabled.
    event.stopPropagation();
  };

  const pageLabel =
    currentPage === 0
      ? "Cover Design"
      : `Design Page ${String(currentPage).padStart(2, "0")}`;

  const progress = ((currentPage + 1) / total) * 100;

  return (
    <div className="hz-showcase-viewer">
      <div style={
        {
            "--showcase-page-height": `${pageHeight}px`,
        } as React.CSSProperties
        }
        ref={scrollRef}
        className="hz-showcase-viewer-scroll"
        role="region"
        aria-label={`${title} design pages`}
        tabIndex={0}
        onWheel={handleWheel}
        onScroll={updateProgress}
      >
        {children}
      </div>

      <div className="hz-showcase-viewer-controls">
        <div className="hz-showcase-viewer-topline">
          <span>
            {String(currentPage + 1).padStart(2, "0")}
            {" — "}
            {pageLabel}
          </span>

          <span className="hz-showcase-scroll-hint">
            <span aria-hidden="true">♧</span>
            Scroll to explore
          </span>
        </div>

        <div
          className="hz-showcase-progress-track"
          role="progressbar"
          aria-label="Project viewing progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={Math.min(currentPage + 1, total)}
        >
          <div
            className="hz-showcase-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="hz-showcase-viewer-bottomline">
          <span>{total} selected designs</span>

          <div className="hz-showcase-viewer-arrows">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Previous design page"
            >
              ←
            </button>

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= total - 1}
              aria-label="Next design page"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
