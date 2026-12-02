import Image from "next/image";
import Link from "next/link";
import FabFeature from "./FabFeature";
import NowPlayingFeature from "./NowPlayingFeature";
import { Section } from "./shared/Section";
import { SectionTitle } from "./shared/SectionTitle";
import { TechTag } from "./shared/TechTag";

const DISCOGS_API = {
  liveUrl: "https://discogs-api.calebvanlue.com/api",
  githubUrl: "https://github.com/caleb-vanlue/discogs-api",
  tags: ["NestJS", "PostgreSQL", "TypeORM", "OpenAPI", "Railway"],
};

export default function FeaturedProjects() {
  return (
    <Section labelledBy="work">
      <SectionTitle
        id="work"
        kicker="Side A"
        aside={<p className="sa-aside">things I wanted to exist, so I made them.</p>}
      >
        Work
      </SectionTitle>

      <div className="flex flex-col gap-7">
        <FabFeature />
        <NowPlayingFeature />

        <article className="sa-card grid items-center gap-10 p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-11">
          <div className="flex flex-col gap-4">
            <h3 className="text-[28px] font-extrabold leading-tight tracking-tight">
              Discogs Collection API
            </h3>
            <p className="text-[17px] leading-relaxed text-muted">
              My record collection as a REST API, cached so it stays inside
              Discogs&rsquo; rate limits. It runs{" "}
              <Link href="/collection" className="sa-link">
                My Records
              </Link>{" "}
              on this site. Calls need a key.
            </p>
            {/* A real request, the way a developer would see it */}
            <div className="rounded-xl bg-ground px-[18px] py-4 font-mono text-sm leading-7 shadow-[inset_0_0_0_1px_var(--sa-line)]">
              <p className="break-all text-accent">
                GET /collection/&#123;userId&#125;?sort_by=dateAdded&amp;limit=1
              </p>
              <p className="text-muted">200 OK</p>
              <p>&quot;title&quot;: &quot;I Think You Think Too Much Of Me&quot;,</p>
              <p>&quot;year&quot;: 2016</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DISCOGS_API.tags.map((tag) => (
                <TechTag key={tag} technology={tag} />
              ))}
            </div>
            <div className="flex gap-6">
              <a href={DISCOGS_API.liveUrl} target="_blank" rel="noopener noreferrer" className="sa-quiet">
                API docs ↗
              </a>
              <a href={DISCOGS_API.githubUrl} target="_blank" rel="noopener noreferrer" className="sa-quiet">
                Source ↗
              </a>
            </div>
          </div>

          <div className="sa-frame bg-white">
            <div className="flex h-[30px] items-center gap-1.5 px-3 text-xs text-gray-500" aria-hidden="true">
              <i className="h-2 w-2 rounded-full bg-gray-300" />
              <i className="h-2 w-2 rounded-full bg-gray-300" />
              <i className="h-2 w-2 rounded-full bg-gray-300" />
              <span className="ml-2">discogs-api.calebvanlue.com/api</span>
            </div>
            <Image
              src="/images/discogs-api-swagger.png"
              alt="The Discogs Collection API's Swagger docs: collection, wantlist, search and suggestion endpoints."
              width={1560}
              height={1125}
              sizes="(min-width: 1024px) 600px, (min-width: 768px) 55vw, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </article>
      </div>
    </Section>
  );
}
