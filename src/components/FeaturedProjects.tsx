import Link from "next/link";
import FabFeature from "./FabFeature";
import NowPlayingFeature from "./NowPlayingFeature";
import { Section } from "./shared/Section";
import { SectionTitle } from "./shared/SectionTitle";
import { TechList } from "./shared/TechList";

const DISCOGS_API = {
  liveUrl: "https://discogs-api.calebvanlue.com/api",
  githubUrl: "https://github.com/caleb-vanlue/discogs-api",
  technologies: ["NestJS", "PostgreSQL", "TypeORM", "OpenAPI", "Railway"],
};

/** The work at full size (docs/adr/0006-flat-and-larger.md): each project on a solid panel, its words under it. */
export default function FeaturedProjects() {
  return (
    <Section labelledBy="work">
      <SectionTitle id="work">Projects</SectionTitle>

      <FabFeature />

      <div className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2">
        <NowPlayingFeature />

        <article className="grid grid-cols-[minmax(0,1fr)] gap-5 md:row-span-2 md:grid-rows-subgrid">
          {/* A real request, the way a developer would see it, on the label's blue in cream ink */}
          <div className="flex min-h-[300px] flex-col justify-center rounded-[10px] bg-navy-600 px-5 py-8 font-mono text-[15px] leading-[1.9] text-[#f1e8d0] sm:px-9">
            <p className="break-words font-bold">
              GET /collection/&#123;userId&#125;
              <br />
              <span className="pl-[2ch]">?sort_by=dateAdded&amp;limit=1</span>
            </p>
            <p className="mb-3">200 OK</p>
            <p>&quot;title&quot;: &quot;I Think You Think Too Much Of Me&quot;,</p>
            <p>&quot;year&quot;: 2016</p>
          </div>

          <div>
            <h3 className="text-[28px] font-extrabold leading-tight tracking-[-0.025em] sm:text-[32px]">
              Discogs Collection API
            </h3>
            <p className="mt-2.5 text-[17px] leading-relaxed">
              My record collection as a REST API, cached so it stays inside Discogs&rsquo; rate limits. It
              runs{" "}
              <Link href="/collection" className="sa-link">
                My Records
              </Link>{" "}
              on this site. Calls need a key.
            </p>
            <TechList items={DISCOGS_API.technologies} className="mt-2" />
            <div className="mt-1 flex flex-wrap gap-x-6">
              <a href={DISCOGS_API.liveUrl} target="_blank" rel="noopener noreferrer" className="sa-quiet">
                API docs ↗
              </a>
              <a href={DISCOGS_API.githubUrl} target="_blank" rel="noopener noreferrer" className="sa-quiet">
                Source ↗
              </a>
            </div>
          </div>
        </article>
      </div>
    </Section>
  );
}
