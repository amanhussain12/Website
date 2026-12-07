
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ShowcaseScroll from "./ShowcaseScroll";

import AboutCloudBackground from "../../about/AboutCloudBackground";
import {
  getWorkProject,
  workProjects,
} from "@/lib/work-gallery";

import "./showcase.css";

type Props = {
  searchParams: {
    slug?: string;
  };
};

export default function ShowcasePage({
  searchParams,
}: Props) {
  const project = getWorkProject(
    searchParams.slug || ""
  );

  if (!project) notFound();

  const projectIndex = workProjects.findIndex(
    (item) => item.slug === project.slug
  );

  const projectNumber = String(
    projectIndex + 1
  ).padStart(2, "0");

  
const imageFile =
  project.slug === "quick-guide"
    ? "/work/quick-guide-showcase.png"
    : project.file &&
        /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(project.file)
      ? project.file
      : project.cover;

  const pdfFile =
    project.file &&
    /\.pdf(\?|$)/i.test(project.file)
      ? project.file
      : null;

  return (
    <main className="hz-showcase">
      <div className="hz-showcase-clouds">
        <AboutCloudBackground />
      </div>

      <div className="hz-showcase-overlay" />

      <div className="hz-showcase-inner">
        <div className="hz-showcase-top">
          <span>
            HUZAIFA NAWAZ / SELECTED WORK
          </span>

          <Link href="/work">
            Back to Work ↗
          </Link>
        </div>

        <div className="hz-showcase-layout">
          <div className="hz-showcase-info">
            <div className="hz-showcase-heading">
              <p className="hz-showcase-category">
                PROJECT {projectNumber} /
                {" "}{project.category}
              </p>

              <h1>{project.title}</h1>

              <p className="hz-showcase-summary">
                A creative exploration in{" "}
                {project.category.toLowerCase()},
                combining thoughtful composition,
                visual storytelling and design.
              </p>
            </div>

            <div className="hz-showcase-meta">
              <div className="hz-showcase-meta-row">
                <span>Project</span>
                <strong>{project.title}</strong>
              </div>

              <div className="hz-showcase-meta-row">
                <span>Category</span>
                <strong>{project.category}</strong>
              </div>

              <div className="hz-showcase-meta-row">
                <span>Designer</span>
                <strong>Huzaifa Nawaz</strong>
              </div>

              <div className="hz-showcase-meta-row">
                <span>Portfolio</span>
                <strong>Selected Work</strong>
              </div>
            </div>
          </div>

          
          
        <div className="hz-showcase-visual">
          <ShowcaseScroll
            title={project.title}
            pageCount={
              new Set([
                ...(imageFile ? [imageFile] : []),
                ...(project.gallery ?? []),
              ]).size
            }
          >
        

            {(() => {
              const pages = [
                ...(imageFile ? [imageFile] : []),
                ...(project.gallery ?? []),
              ].filter((src, index, all) => all.indexOf(src) === index);
            
              return pages.length > 0 ? (
                <div className="hz-showcase-scroll-gallery">
                  {pages.map((src, index) => (
                    <figure
                      className="hz-showcase-scroll-page"
                      key={`${src}-${index}`}
                    >
                      <img
                        src={src}
                        alt={`${project.title} — page ${index + 1}`}
                        loading={index === 0 ? "eager" : "lazy"}
                        draggable={false}
                      />

                      <figcaption>
                        <span>
                          {String(index + 1).padStart(2, "0")}
                          {" / "}
                          {String(pages.length).padStart(2, "0")}
                        </span>
                        <span>{project.category}</span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : pdfFile ? (
                <iframe
                  src={`${pdfFile}#toolbar=0`}
                  title={`${project.title} PDF`}
                  className="hz-showcase-scroll-pdf"
                />
              ) : (
                <div className="hz-showcase-scroll-empty">
                  <h2>{project.title}</h2>
                  <p>Project artwork coming soon.</p>
                </div>
              );
            })()}
          </ShowcaseScroll>
        </div>
        </div>


        <div className="hz-showcase-bottom">
          <span>
            {projectNumber} /{" "}
            {String(workProjects.length).padStart(
              2,
              "0"
            )}
          </span>

          <Link href="/work">
            Explore More Projects ↗
          </Link>
        </div>
      </div>
    </main>
  );
}
