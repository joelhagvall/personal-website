"use client";

import { GitHubLogoIcon, LinkedInLogoIcon } from "@radix-ui/react-icons";
import {
  Star,
  GitFork,
  Code,
  Smartphone,
  Headphones,
  Shield,
  ExternalLink,
  FileText,
  Bot,
  Globe,
  TrainFront,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type {
  IconName,
  ProjectCaseStudy,
  ProjectPhoto,
  ProjectProofItem,
  ProjectProofSource,
  ProjectVideo,
} from "@/types/project";
import { parseSimpleMarkdown } from "@/lib/markdown";
import { LABELS, PROJECTS_CONTENT } from "@/data/content";

interface ProjectCardProps {
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string | undefined;
  iconName: IconName;
  status?: string | undefined;
  stars?: number | undefined;
  forks?: number | undefined;
  linkedinUrl?: string | undefined;
  demoUrl?: string | undefined;
  npmUrl?: string | undefined;
  modelUrl?: string | undefined;
  publicationUrl?: string | undefined;
  image?: string | undefined;
  imagePriority?: boolean | undefined;
  caseStudy?: ProjectCaseStudy | undefined;
  video?: ProjectVideo | undefined;
  photo?: ProjectPhoto | undefined;
}

const iconMap = {
  code: Code,
  smartphone: Smartphone,
  headphones: Headphones,
  shield: Shield,
  bot: Bot,
  train: TrainFront,
};

function RedditIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
    </svg>
  );
}

function NpmIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z" />
    </svg>
  );
}

function ProofSourceIcon({
  iconName,
}: {
  iconName: ProjectProofSource["iconName"];
}) {
  const iconClassName = "h-3 w-3";

  switch (iconName) {
    case "dfri":
      return (
        <Image
          src="/media/dfri-logo.png"
          alt=""
          width={12}
          height={12}
          className={`${iconClassName} rounded-[2px]`}
        />
      );
    case "feber":
      return (
        <Image
          src="/media/feber-logo.png"
          alt=""
          width={12}
          height={12}
          className={`${iconClassName} rounded-[2px]`}
        />
      );
    case "stockholm-university":
      return (
        <Image
          src="/media/su-logo.png"
          alt=""
          width={12}
          height={12}
          className={`${iconClassName} rounded-full`}
        />
      );
    case "maskera":
      return (
        <Image
          src="/media/maskera-logo.svg"
          alt=""
          width={12}
          height={12}
          className={`${iconClassName} rounded-[3px]`}
        />
      );
    case "under-stockholm":
      return (
        <Image
          src="/media/under-stockholm-logo.svg"
          alt=""
          width={12}
          height={12}
          className={`${iconClassName} rounded-[3px]`}
        />
      );
    case "huggingface":
      return (
        <Image
          src="/media/huggingface-logo.svg"
          alt=""
          width={12}
          height={12}
          className={iconClassName}
        />
      );
    case "reddit":
      return <RedditIcon className={`${iconClassName} text-brand-reddit`} />;
    case "npm":
      return <NpmIcon className={`${iconClassName} text-brand-npm`} />;
    case "linkedin":
      return (
        <LinkedInLogoIcon
          className={`${iconClassName} text-brand-linkedin`}
          aria-hidden="true"
        />
      );
    case "github":
      return (
        <GitHubLogoIcon
          className={`${iconClassName} text-black`}
          aria-hidden="true"
        />
      );
    case "website":
      return (
        <Globe className={`${iconClassName} text-primary-foreground`} aria-hidden="true" />
      );
  }
}

function ProofSourceChip({ source }: { source: ProjectProofSource }) {
  const isInternal = source.url.startsWith("/");
  return (
    <Link
      href={source.url}
      {...(isInternal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      aria-label={
        isInternal
          ? `Source: ${source.label}`
          : `Source: ${source.label} (opens in new tab)`
      }
      className="group inline-flex -translate-y-px items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/6 py-0.5 pl-1 pr-2 align-middle text-xs font-medium text-foreground/80 transition-colors hover:border-white/20 hover:bg-white/12 hover:text-foreground focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/90">
        <ProofSourceIcon iconName={source.iconName} />
      </span>
      {source.label}
    </Link>
  );
}

function CaseStudyText({ item }: { item: ProjectProofItem }) {
  return (
    <>
      {item.text}
      {item.sources && item.sources.length > 0 ? (
        <>
          {" "}
          <span className="inline-flex flex-wrap gap-1.5 align-middle">
            {item.sources.map((source) => (
              <ProofSourceChip key={source.url} source={source} />
            ))}
          </span>
        </>
      ) : null}
    </>
  );
}

function CaseStudyItem({
  label,
  items,
  className,
}: {
  label: string;
  items: readonly ProjectProofItem[];
  className?: string | undefined;
}) {
  return (
    <div
      className={`rounded-lg border border-white/10 bg-black/20 p-4 ${className ?? ""}`}
    >
      <dt className="text-sm font-medium tracking-normal text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-3 leading-relaxed text-foreground/90">
        {/* Several points read as a list; a single one stays a sentence */}
        {items.length > 1 ? (
          <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
            {items.map((item) => (
              <li key={item.text}>
                <CaseStudyText item={item} />
              </li>
            ))}
          </ul>
        ) : (
          items.map((item) => (
            <p key={item.text}>
              <CaseStudyText item={item} />
            </p>
          ))
        )}
      </dd>
    </div>
  );
}

export function ProjectCard({
  title,
  description,
  technologies,
  githubUrl,
  iconName,
  status,
  stars,
  forks,
  linkedinUrl,
  demoUrl,
  npmUrl,
  modelUrl,
  publicationUrl,
  image,
  imagePriority,
  caseStudy,
  video,
  photo,
}: ProjectCardProps) {
  const Icon = iconMap[iconName];
  // Links already shown as proof-source chips are dropped from the footer
  // row so the same destination isn't listed twice on one card.
  const proofUrls = new Set(
    caseStudy?.proof.flatMap((item) => item.sources?.map((s) => s.url) ?? []) ?? []
  );
  const isNotProof = (url: string | undefined) =>
    url !== undefined && !proofUrls.has(url);
  const footerLinks = {
    demoUrl: isNotProof(demoUrl) ? demoUrl : undefined,
    npmUrl: isNotProof(npmUrl) ? npmUrl : undefined,
    modelUrl: isNotProof(modelUrl) ? modelUrl : undefined,
    publicationUrl: isNotProof(publicationUrl) ? publicationUrl : undefined,
    githubUrl: isNotProof(githubUrl) ? githubUrl : undefined,
    linkedinUrl: isNotProof(linkedinUrl) ? linkedinUrl : undefined,
  };
  const hasFooterLinks = Object.values(footerLinks).some(Boolean);
  const hasStars = stars !== undefined && stars > 0;
  const hasForks = forks !== undefined && forks > 0;

  return (
    <div className="project-card-item">
      <Card className="h-full p-6 bg-primary/5 hover:bg-primary/10 transition-all duration-300 border border-primary/10">
        <div className="space-y-4">
          <div className="mb-4 space-y-1">
            <h3 className="text-2xl font-semibold flex items-center gap-2">
              <Icon className="text-primary" size={24} aria-hidden="true" />
              {title}
            </h3>
            {status && (
              <p className="pl-8 text-xs text-muted-foreground">{status}</p>
            )}
          </div>

          <p className="text-muted-foreground text-lg">
            {parseSimpleMarkdown(description)}
          </p>

          {caseStudy ? (
            <dl
              className={`grid gap-3 ${caseStudy.proof.length > 1 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
            >
              <CaseStudyItem
                label={PROJECTS_CONTENT.caseLabels.problem}
                items={[{ text: caseStudy.problem }]}
              />
              <CaseStudyItem
                label={PROJECTS_CONTENT.caseLabels.built}
                items={caseStudy.built}
              />
              <CaseStudyItem
                label={PROJECTS_CONTENT.caseLabels.proof}
                items={caseStudy.proof}
                className={caseStudy.proof.length > 1 ? "md:col-span-2" : undefined}
              />
            </dl>
          ) : null}

          {video ? (
            <figure className="space-y-2">
              {/* preload="none": nothing is downloaded until the visitor presses play */}
              <video
                controls
                playsInline
                preload="none"
                poster={video.poster}
                width={video.width}
                height={video.height}
                aria-label={video.label}
                className="w-full max-w-xs h-auto rounded-lg border border-primary/20"
              >
                <source src={video.src} type="video/mp4" />
              </video>
              <figcaption className="text-sm text-muted-foreground">{video.note}</figcaption>
            </figure>
          ) : image || photo ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {image && (
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="relative w-full max-w-xl aspect-video rounded-lg overflow-hidden border border-primary/20 hover:border-primary/40 transition-all duration-300 cursor-pointer">
                      <Image
                        src={image}
                        alt={`${title} screenshot`}
                        fill
                        loading={imagePriority ? "eager" : "lazy"}
                        className="object-cover object-top"
                      />
                    </button>
                  </DialogTrigger>
                  <DialogContent
                    className="max-w-5xl p-0 border-none bg-transparent"
                    aria-describedby={undefined}
                  >
                    <DialogTitle className="sr-only">{title} screenshot</DialogTitle>
                    <Image
                      src={image}
                      alt={`${title} screenshot`}
                      width={1920}
                      height={1080}
                      className="w-full h-auto rounded-lg"
                    />
                  </DialogContent>
                </Dialog>
              )}
              {photo && (
                <figure className="w-full max-w-64 shrink-0 space-y-2 sm:w-56 lg:w-64">
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="relative block w-full aspect-[4/5] rounded-lg overflow-hidden border border-primary/20 hover:border-primary/40 transition-all duration-300 cursor-pointer">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="256px"
                          loading="lazy"
                          className="object-cover"
                        />
                      </button>
                    </DialogTrigger>
                    <DialogContent
                      className="max-w-lg p-0 border-none bg-transparent"
                      aria-describedby={undefined}
                    >
                      <DialogTitle className="sr-only">{photo.caption}</DialogTitle>
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        className="w-full h-auto rounded-lg"
                      />
                    </DialogContent>
                  </Dialog>
                  <figcaption className="text-sm text-muted-foreground">{photo.caption}</figcaption>
                </figure>
              )}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {technologies.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-white/10 rounded-full text-sm text-primary"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* GitHub Stats */}
          {(hasStars || hasForks) && (
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground" aria-label="GitHub statistics">
              {hasStars && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                  <span aria-label={`${stars} stars`}>{stars}</span>
                </div>
              )}
              {hasForks && (
                <div className="flex items-center gap-1">
                  <GitFork className="w-4 h-4 text-blue-400" aria-hidden="true" />
                  <span aria-label={`${forks} forks`}>{forks}</span>
                </div>
              )}
            </div>
          )}

          {hasFooterLinks ? (
            <div className="flex items-center gap-4 flex-wrap" role="group" aria-label="Project links">
              {footerLinks.demoUrl && (
                <Link
                  href={footerLinks.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.liveDemo} of ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  {LABELS.liveDemo}
                </Link>
              )}
              {footerLinks.npmUrl && (
                <Link
                  href={footerLinks.npmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.npmPackage} for ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  {LABELS.npmPackage}
                </Link>
              )}
              {footerLinks.modelUrl && (
                <Link
                  href={footerLinks.modelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.huggingFaceModel} for ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  {LABELS.huggingFaceModel}
                </Link>
              )}
              {footerLinks.publicationUrl && (
                <Link
                  href={footerLinks.publicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.publication} for ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  {LABELS.publication}
                </Link>
              )}
              {footerLinks.githubUrl && (
                <Link
                  href={footerLinks.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.sourceCode} for ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <GitHubLogoIcon aria-hidden="true" />
                  {LABELS.sourceCode}
                </Link>
              )}
              {footerLinks.linkedinUrl && (
                <Link
                  href={footerLinks.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${LABELS.linkedinPost} about ${title} (opens in new tab)`}
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                >
                  <LinkedInLogoIcon aria-hidden="true" />
                  {LABELS.linkedinPost}
                </Link>
              )}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
