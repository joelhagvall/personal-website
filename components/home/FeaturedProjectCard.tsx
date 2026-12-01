import { ExternalLink, MoveRight } from "lucide-react";
import Link from "next/link";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { AnimatedCard } from "@/components/AnimatedCard";
import { featuredProject } from "@/data/featured-project";
import { LINK_STYLES } from "@/lib/styles";
import { HOME_CONTENT, LABELS } from "@/data/content";

export function FeaturedProjectCard() {
  return (
    <AnimatedCard as="section" aria-labelledby="featured-project-heading" className="col-span-full md:col-span-4">
      <h2 id="featured-project-heading" className="text-2xl font-semibold mb-4">
        {HOME_CONTENT.featuredProject.heading}
      </h2>
      <div className="space-y-4">
        <h3 className="text-xl font-medium">{featuredProject.title}</h3>
        <p className="text-muted-foreground text-lg">
          {featuredProject.description}
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          {featuredProject.demoUrl && (
            <a
              href={featuredProject.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 ${LINK_STYLES.primary}`}
            >
              <ExternalLink size={16} aria-hidden="true" />
              {featuredProject.demoLabel}
            </a>
          )}
          <a
            href={featuredProject.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 ${LINK_STYLES.primary}`}
          >
            <GitHubLogoIcon aria-hidden="true" />
            {LABELS.sourceCode}
          </a>
          <Link href="/projects" className={`ml-auto ${LINK_STYLES.button}`}>
            {LABELS.moreProjects}
            <MoveRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </AnimatedCard>
  );
}
