
import { getSite } from "@/lib/content";
import AboutCloudBackground from "./AboutCloudBackground";
import AboutEditorial from "./AboutEditorial";

import "./about-editorial.css";

export const metadata = {
  title: "About Huzaifa Nawaz",
  description:
    "Meet Huzaifa Nawaz, a graphic designer specializing in branding, social media, and visual design.",
};

export default async function AboutPage() {
  const site = await getSite();

  return (
    <main className="hz-about-editorial">
      <div className="hz-about-editorial-bg" aria-hidden="true">
        <AboutCloudBackground />
      </div>

      <AboutEditorial
        intro={site.about?.intro}
        email={site.contact?.email || ""}
      />
    </main>
  );
}
