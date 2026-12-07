
"use client";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from "react";

import {
  getProjectUrl,
  workProjects,
} from "@/lib/work-gallery";

const WALL_CONFIG = {
  rows: 5,
  repetitions: 5,
  dragThreshold: 6,
  wheelSensitivity: 1,
};

/*
 * Repeat the dummy projects to create a large,
 * continuous gallery wall.
 *
 * Each tile still points to its original project.
 * Replace cover/file paths in lib/work-gallery.ts
 * when the real artwork is ready.
 */


const wallItems = Array.from(
  {
    length:
      workProjects.length *
        WALL_CONFIG.repetitions +
      5,
  },
  (_, index) => ({
    project:
      workProjects[index % workProjects.length],
    key: `${index}-${
      workProjects[index % workProjects.length].slug
    }`,
  })
);


export default function WorkWall() {
  const viewportRef = useRef<HTMLDivElement>(null);

  const pointerRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    scrollX: 0,
    scrollY: 0,
    dragged: false,
  });

  const blockClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const positionWall = () => {
      const maxX =
        viewport.scrollWidth - viewport.clientWidth;

      const maxY =
        viewport.scrollHeight - viewport.clientHeight;

      viewport.scrollLeft = Math.max(0, maxX * 0.27);
      viewport.scrollTop = Math.max(0, maxY * 0.5);
    };

    const frame = requestAnimationFrame(positionWall);

    return () => cancelAnimationFrame(frame);
  }, []);

  
const handlePointerDown = (
  event: PointerEvent<HTMLDivElement>
) => {
  if (
    event.pointerType !== "mouse" ||
    event.button !== 0
  ) {
    return;
  }

  const viewport = viewportRef.current;
  if (!viewport) return;

  pointerRef.current = {
    active: true,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    scrollX: viewport.scrollLeft,
    scrollY: viewport.scrollTop,
    dragged: false,
  };

  blockClickRef.current = false;

  // Do not capture pointer here.
  // Normal clicks must reach project links.
};

const handlePointerMove = (
        event: PointerEvent<HTMLDivElement>
      ) => {
        const viewport = viewportRef.current;
        const pointer = pointerRef.current;
      
        if (
          !viewport ||
          !pointer.active ||
          pointer.pointerId !== event.pointerId
        ) {
          return;
        }
      
        const dx = event.clientX - pointer.startX;
        const dy = event.clientY - pointer.startY;
      
        if (
          !pointer.dragged &&
          Math.hypot(dx, dy) > WALL_CONFIG.dragThreshold
        ) {
          pointer.dragged = true;
          blockClickRef.current = true;
          setDragging(true);
        
          // Capture only after actual dragging starts.
          viewport.setPointerCapture(event.pointerId);
        }
      
        if (!pointer.dragged) return;
      
        viewport.scrollLeft = pointer.scrollX - dx;
        viewport.scrollTop = pointer.scrollY - dy;
      };
      
      const handlePointerUp = (
        event: PointerEvent<HTMLDivElement>
      ) => {
        const viewport = viewportRef.current;
      
        pointerRef.current.active = false;
        setDragging(false);
      
        if (
          viewport?.hasPointerCapture(event.pointerId)
        ) {
          viewport.releasePointerCapture(event.pointerId);
        }
      };


  const handleWheel = (
    event: WheelEvent<HTMLDivElement>
  ) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (event.ctrlKey) return;

    const horizontal =
      event.shiftKey || Math.abs(event.deltaX) >
      Math.abs(event.deltaY);

    const delta = horizontal
      ? event.deltaX || event.deltaY
      : event.deltaY;

    if (horizontal) {
      viewport.scrollLeft +=
        delta * WALL_CONFIG.wheelSensitivity;
    } else {
      viewport.scrollTop +=
        delta * WALL_CONFIG.wheelSensitivity;
    }
  };

  return (
    <main className="hz-wall-page">
      <Link
        href="/"
        className="hz-wall-back"
        aria-label="Back to home"
      >
        <span aria-hidden="true">×</span>
      </Link>
      <div
        ref={viewportRef}
        className={[
          "hz-wall-viewport",
          dragging ? "is-dragging" : "",
        ].join(" ")}
        aria-label="Interactive portfolio image gallery"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={() => {
          pointerRef.current.active = false;
          setDragging(false);
        }}
        onWheel={handleWheel}
        onClickCapture={(event) => {
          if (blockClickRef.current) {
            event.preventDefault();
            event.stopPropagation();
            blockClickRef.current = false;
          }
        }}
      >
        <div
          className="hz-wall-grid"
          style={{
            gridTemplateRows: `repeat(${WALL_CONFIG.rows}, var(--tile-size))`,
          }}
        >
          {wallItems.map(({ project, key }, index) => {
            const href = getProjectUrl(project);

            return (
              <a
                key={key}
                href={href}
                className={`hz-wall-tile hz-wall-tone-${project.tone}`}
                aria-label={`View ${project.title}`}
                draggable={false}
              >
                {project.cover ? (
                  <img
                    src={project.cover}
                    alt={project.title}
                    draggable={false}
                    loading={index < 24 ? "eager" : "lazy"}
                  />
                ) : (
                  <div
                    className="hz-wall-dummy"
                    aria-hidden="true"
                  >
                    <div className="hz-wall-dummy-shape" />
                    <span className="hz-wall-dummy-initial">
                      {project.title
                        .split(" ")
                        .map((word) => word[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                  </div>
                )}

                <span className="hz-wall-tile-caption">
                  {project.title}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </main>
  );
}
