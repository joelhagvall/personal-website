import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CONTACT_CONTENT } from "@/data/content";
import { BREADCRUMBS, PAGE_METADATA } from "@/data/seo-metadata";
import { contactPageJsonLd, createBreadcrumbsJsonLd, safeJsonLd } from "@/lib/seo";

const breadcrumbsJsonLd = createBreadcrumbsJsonLd([
  BREADCRUMBS.home,
  BREADCRUMBS.contact,
]);

export const metadata: Metadata = PAGE_METADATA.contact;

export default function ContactPage() {
  const content = CONTACT_CONTENT;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbsJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(contactPageJsonLd) }}
      />
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">{content.pageTitle}</h1>
      </div>

      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p>{content.intro}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.channels.heading}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold">{content.channels.email.label}</h3>
              <p className="text-sm">
                <a
                  href={`mailto:${content.channels.email.value}`}
                  className="text-primary hover:underline"
                >
                  {content.channels.email.value}
                </a>
              </p>
              <p className="text-sm text-muted-foreground">
                {content.channels.email.description}
              </p>
            </div>
            <div>
              <h3 className="font-semibold">{content.channels.github.label}</h3>
              <p className="text-sm">
                <a
                  href={content.channels.github.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {content.channels.github.value}
                </a>
              </p>
              <p className="text-sm text-muted-foreground">
                {content.channels.github.description}
              </p>
            </div>
            <div>
              <h3 className="font-semibold">
                {content.channels.linkedin.label}
              </h3>
              <p className="text-sm">
                <a
                  href={content.channels.linkedin.value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {content.channels.linkedin.value}
                </a>
              </p>
              <p className="text-sm text-muted-foreground">
                {content.channels.linkedin.description}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.freelance.heading}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {content.freelance.prefix}
              <a
                href={content.freelance.linkHref}
                className="text-primary underline underline-offset-2 hover:text-primary/80"
              >
                {content.freelance.linkLabel}
              </a>
              {content.freelance.suffix}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.security.heading}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {content.security.prefix}
              <a
                href={content.security.linkHref}
                className="text-primary underline underline-offset-2 hover:text-primary/80"
              >
                {content.security.linkLabel}
              </a>
              {content.security.suffix}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
