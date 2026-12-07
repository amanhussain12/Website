import { getSite } from "@/lib/content";
import ContactScene from "./ContactScene";

import "./contact.css";

export const metadata = {
  title: "Contact | Huzaifa Nawaz",
  description:
    "Have a project in mind? Connect with Huzaifa Nawaz for branding, visual design, and creative collaborations.",
};

export default async function ContactPage() {
  const site = await getSite();

  return (
    <ContactScene
      email={site.contact?.email || ""}
      phone={site.contact?.phone || ""}
      linkedin={site.contact?.linkedin || ""}
    />
  );
}
