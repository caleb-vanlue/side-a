"use client";

import { PageLayout } from "../layout";
import {
  Hero,
  Experience,
  TechnicalSkills,
  FeaturedProjects,
  ContactSection,
} from "./index";

/** Hello, projects, experience, skills, and say hi. */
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
