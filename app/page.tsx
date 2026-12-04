import { Footer } from "@/components/Footer";
import {
  HeroSection,
  FreelanceCard,
  IntroductionCard,
  TechStackCard,
  FeaturedProjectCard,
  FeaturedBlogCard,
  PublicationsCard,
  GitHubCalendarCard,
} from "@/components/home";
import { publications } from "@/data/publications";
import { getFeaturedPost } from "@/lib/blog";
import { createScholarlyArticleJsonLd, safeJsonLd } from "@/lib/seo";

const publicationSchemas = publications.map(createScholarlyArticleJsonLd);

export default function Home() {
  const featuredPost = getFeaturedPost();

  return (
    <div className="min-h-screen">
      {publicationSchemas.map((schema) => (
        <script
          key={schema.identifier}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }}
        />
      ))}
      <HeroSection />
      <div className="p-8 md:p-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            <IntroductionCard />
            <FreelanceCard />
            <TechStackCard />
            <FeaturedProjectCard />
            <PublicationsCard />
            <FeaturedBlogCard post={featuredPost} />
            <GitHubCalendarCard />
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
