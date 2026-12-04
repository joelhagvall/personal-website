import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SOCIAL } from "@/lib/constants";
import { SECURITY_CONTENT } from "@/data/security";
import { BREADCRUMBS } from "@/data/seo-metadata";
import { createBreadcrumbsJsonLd, safeJsonLd } from "@/lib/seo";

const breadcrumbsJsonLd = createBreadcrumbsJsonLd([
  BREADCRUMBS.home,
  BREADCRUMBS.securityPolicy,
]);

export default function SecurityPolicyPage() {
  const content = SECURITY_CONTENT;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbsJsonLd) }}
      />
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">{content.page.title}</h1>
      </div>

      <div className="space-y-6">
        {/* Responsible Disclosure */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.responsibleDisclosure.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>{content.responsibleDisclosure.intro}</p>

            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">
                {content.responsibleDisclosure.whatToReport.title}
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {content.responsibleDisclosure.whatToReport.items.map(
                  (item, index) => (
                    <li key={index}>{item}</li>
                  )
                )}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* How to Report */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.howToReport.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {content.howToReport.steps.map((step) => (
                <div key={step.number} className="flex items-start gap-3">
                  <Badge variant="outline" className="mt-1">
                    {step.number}
                  </Badge>
                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {step.description}{" "}
                      {step.number === "1" && (
                        <a
                          href={`mailto:${SOCIAL.email}`}
                          className="text-primary hover:underline"
                        >
                          {SOCIAL.email}
                        </a>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* What to Expect */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.whatToExpect.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {content.whatToExpect.timeline.map((item, index) => (
                <div key={index} className="space-y-2">
                  <h3 className="font-semibold">{item.time}</h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.guidelines.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
              {content.guidelines.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Recognition */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.recognition.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {content.recognition.text}
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle as="h2">{content.contact.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                <strong>{content.contact.securityEmailLabel}</strong>{" "}
                <a
                  href={`mailto:${SOCIAL.email}`}
                  className="text-primary hover:underline"
                >
                  {SOCIAL.email}
                </a>
              </p>
              <p className="text-sm">
                <strong>{content.contact.securityTxtLabel}</strong>{" "}
                <a
                  href={content.contact.securityTxtPath}
                  className="text-primary hover:underline"
                >
                  {content.contact.securityTxtPath}
                </a>
              </p>
              <p className="text-sm text-muted-foreground">
                {content.contact.generalInquiries}{" "}
                <a href="/contact" className="text-primary underline underline-offset-2 hover:text-primary/80">
                  {content.contact.aboutPageLink}
                </a>
                .
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
