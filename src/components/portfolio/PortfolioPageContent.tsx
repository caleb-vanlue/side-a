"use client";

import { PageLayout } from "../layout";
import {
  Hero,
  Experience,
  TechnicalSkills,
  FeaturedProjects,
  ContactSection,
} from "./index";

/** Liner notes: hello, the work, the tracklist, what I work with, and say hi. */
export default function PortfolioPageContent() {
  return (
    <PageLayout>
      <Hero />
      <FeaturedProjects />
      <Experience />
      <TechnicalSkills />
      <ContactSection />
    </PageLayout>
  );
}
