/**
 * Centralized project data
 * All project information in one place
 */

import type { Project } from "@/types/project";
import messages from "@/messages/en.json";

const projectCopy = messages.projects.items;

/** Short case study points without sources, one per line on the card */
const points = (texts: readonly string[]) => texts.map((text) => ({ text }));

/** Helper to build GitHub URL from owner and repo */
export const getGitHubUrl = (owner: string, repo: string) =>
  `https://github.com/${owner}/${repo}`;

export const PROJECTS: Project[] = [
  {
    title: projectCopy.maskera.title,
    description: projectCopy.maskera.summary,
    technologies: [
      "TypeScript",
      "ONNX",
      "Transformers.js",
      "WebGPU",
      "MCP",
      "Browser Extension",
      "Hugging Face",
      "PyTorch",
    ],
    owner: "joelhagvall",
    repo: "maskera",
    iconName: "shield",
    status: projectCopy.maskera.status,
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.maskera.problem,
      built: points(projectCopy.maskera.built),
      proof: [
        {
          text: projectCopy.maskera.proof.benchmarks,
          sources: [
            {
              label: messages.projects.linkLabels.maskeraBenchmarks,
              url: "https://github.com/joelhagvall/maskera/blob/main/docs/BENCHMARKS.md",
              iconName: "github",
            },
            {
              label: messages.projects.linkLabels.maskeraWhitepaper,
              url: "https://maskera.dev/whitepaper.pdf",
              iconName: "website",
            },
            {
              label: messages.projects.linkLabels.maskeraEvalPost,
              url: "/blog/autonomous-ner-eval-loop",
              iconName: "website",
            },
          ],
        },
        {
          text: projectCopy.maskera.proof.links,
          sources: [
            {
              label: messages.projects.linkLabels.maskeraDemo,
              url: "https://maskera.dev/en",
              iconName: "maskera",
            },
            {
              label: messages.projects.linkLabels.maskeraExtension,
              url: "https://maskera.dev/en/services",
              iconName: "maskera",
            },
            {
              label: messages.projects.linkLabels.npm,
              url: "https://www.npmjs.com/package/maskera",
              iconName: "npm",
            },
            {
              label: messages.projects.linkLabels.huggingFace,
              url: "https://huggingface.co/joelhagvall/maskera-sv-ner",
              iconName: "huggingface",
            },
            {
              label: messages.projects.linkLabels.hagvallLabs,
              url: "https://hagvall-labs.com/en",
              iconName: "website",
            },
          ],
        },
      ],
    },
    demoUrl: "https://maskera.dev/en",
    npmUrl: "https://www.npmjs.com/package/maskera",
    modelUrl: "https://huggingface.co/joelhagvall/maskera-sv-ner",
    image: "/media/maskera-demo.webp",
  },
  {
    title: projectCopy.macUse.title,
    description: projectCopy.macUse.summary,
    technologies: [
      "C",
      "Objective-C",
      "Swift",
      "Chrome CDP",
      "MCP",
      "macOS Accessibility",
      "Vision OCR",
    ],
    owner: "joelhagvall",
    repo: "mac-use",
    iconName: "code",
    status: projectCopy.macUse.status,
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.macUse.problem,
      built: points(projectCopy.macUse.built),
      proof: [
        {
          text: projectCopy.macUse.proof.agentBench,
          sources: [
            {
              label: messages.projects.linkLabels.macUseBenchmarks,
              url: "https://github.com/joelhagvall/mac-use/blob/main/BENCHMARKS.md",
              iconName: "github",
            },
            {
              label: messages.projects.linkLabels.macAgentBenchPr,
              url: "https://github.com/PrithviSeran/mac-agent-bench/pull/1",
              iconName: "github",
            },
          ],
        },
        {
          text: projectCopy.macUse.proof.browserBench,
          sources: [
            {
              label: messages.projects.linkLabels.github,
              url: getGitHubUrl("joelhagvall", "mac-use"),
              iconName: "github",
            },
          ],
        },
      ],
    },
  },
  {
    title: projectCopy.rundvy.title,
    description: projectCopy.rundvy.summary,
    technologies: ["TypeScript", "Three.js", "WebGL", "Vite", "Cloudflare Pages"],
    iconName: "code",
    status: projectCopy.rundvy.status,
    prominence: "supporting",
    caseStudy: {
      problem: projectCopy.rundvy.problem,
      built: points(projectCopy.rundvy.built),
      proof: [
        {
          text: projectCopy.rundvy.proof.live,
          sources: [
            {
              label: messages.projects.linkLabels.rundvySite,
              url: "https://rundvy.com/en/",
              iconName: "website",
            },
            {
              label: messages.projects.linkLabels.hagvallLabs,
              url: "https://hagvall-labs.com/en",
              iconName: "website",
            },
          ],
        },
      ],
    },
    demoUrl: "https://rundvy.com/en/",
  },
  {
    title: projectCopy.jarvisPanel.title,
    description: projectCopy.jarvisPanel.summary,
    owner: "joelhagvall",
    repo: "jarvis-panel",
    technologies: [
      "ESP32-P4",
      "C++",
      "ESPHome",
      "LVGL",
      "Python",
      "Home Assistant",
      "Claude",
      "Raspberry Pi",
    ],
    iconName: "bot",
    status: projectCopy.jarvisPanel.status,
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.jarvisPanel.problem,
      built: [
        {
          text: projectCopy.jarvisPanel.built[0]!,
          sources: [
            {
              label: messages.projects.linkLabels.waveshareBoard,
              url: "https://www.waveshare.com/esp32-p4-wifi6-touch-lcd-7b.htm",
              iconName: "website",
            },
          ],
        },
        ...points(projectCopy.jarvisPanel.built.slice(1)),
      ],
      proof: points(projectCopy.jarvisPanel.proof),
    },
    image: "/media/jarvis-panel.webp",
    video: {
      src: "/media/jarvis-panel-demo.mp4",
      poster: "/media/jarvis-panel-demo-poster.webp",
      width: 720,
      height: 1280,
      label: projectCopy.jarvisPanel.video.label,
      note: projectCopy.jarvisPanel.video.note,
    },
  },
  {
    title: projectCopy.dataWipeMailer.title,
    description: projectCopy.dataWipeMailer.summary,
    technologies: ["TypeScript", "Next.js", "Tailwind CSS", "shadcn/ui"],
    owner: "joelhagvall",
    repo: "data-wipe-mailer",
    iconName: "shield",
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.dataWipeMailer.problem,
      built: points(projectCopy.dataWipeMailer.built),
      proof: [
        {
          text: projectCopy.dataWipeMailer.proof.linkedin,
          sources: [
            {
              label: messages.projects.linkLabels.linkedinLaunch,
              url: "https://www.linkedin.com/posts/joel-h%C3%A4gvall-810601147_sweden-is-one-of-the-few-countries-where-activity-7393215112825892864-88Yf?utm_source=share&utm_medium=member_desktop&rcm=ACoAACOBw0wBEi2wQSiatRzxAKJ2zpXZfInx2iI",
              iconName: "linkedin",
            },
          ],
        },
        {
          text: projectCopy.dataWipeMailer.proof.dfri,
          sources: [
            {
              label: messages.projects.linkLabels.dfriReference,
              url: "https://www.dfri.se/sv/engagera-dig/hur-tar-jag-bort/",
              iconName: "dfri",
            },
          ],
        },
        {
          text: projectCopy.dataWipeMailer.proof.redditEarlyFeedback,
          sources: [
            {
              label: messages.projects.linkLabels.redditEarlyFeedback,
              url: "https://www.reddit.com/r/sweden/comments/1qqd4jp/hur_jag_raderade_mig_fr%C3%A5n_sidor_som_ratsit_mrkoll/",
              iconName: "reddit",
            },
          ],
        },
        {
          text: projectCopy.dataWipeMailer.proof.redditIndependentShare,
          sources: [
            {
              label: messages.projects.linkLabels.redditIndependentShare,
              url: "https://www.reddit.com/r/sweden/comments/1vomcas/v%C3%A4nlig_p%C3%A5minnelse_s%C3%A5_g%C3%B6r_du_f%C3%B6r_att_radera_din/",
              iconName: "reddit",
            },
          ],
        },
      ],
    },
    demoUrl: "https://data-wipe-mailer.vercel.app",
    image: "/media/data-wipe-mailer-screen.webp",
  },
  {
    title: projectCopy.underStockholm.title,
    description: projectCopy.underStockholm.summary,
    technologies: ["TypeScript", "three.js", "Rapier", "WebGL", "Vite", "Bun"],
    owner: "joelhagvall",
    repo: "under-stockholm",
    iconName: "train",
    status: projectCopy.underStockholm.status,
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.underStockholm.problem,
      built: points(projectCopy.underStockholm.built),
      proof: [
        {
          text: projectCopy.underStockholm.proof.live,
          sources: [
            {
              label: messages.projects.linkLabels.underStockholm,
              url: "https://understockholm.com",
              iconName: "under-stockholm",
            },
            {
              label: messages.projects.linkLabels.github,
              url: getGitHubUrl("joelhagvall", "under-stockholm"),
              iconName: "github",
            },
          ],
        },
        {
          text: projectCopy.underStockholm.proof.founderHouse,
          sources: [
            {
              label: messages.projects.linkLabels.founderHouseEvent,
              url: "https://www.anthropic.com/events/claude-founder-house-stockholm",
              iconName: "website",
            },
            {
              label: messages.projects.linkLabels.founderHouseLinkedin,
              url: "https://www.linkedin.com/posts/chiaramassironi_last-wednesday-we-welcomed-over-350-founders-ugcPost-7518616074645504000-G5nH/",
              iconName: "linkedin",
            },
          ],
        },
        {
          text: projectCopy.underStockholm.proof.feber,
          sources: [
            {
              label: messages.projects.linkLabels.feber,
              url: "https://feber.se/spel/utforska-stockholms-tunnelbana-i-webbsimulator/496748/",
              iconName: "feber",
            },
          ],
        },
        {
          text: projectCopy.underStockholm.proof.reddit,
          sources: [
            {
              label: messages.projects.linkLabels.redditLaunch,
              url: "https://www.reddit.com/r/tunnelbana/comments/1wsdlik/under_stockholm_hela_tunnelbanan_i_webbl%C3%A4saren/",
              iconName: "reddit",
            },
          ],
        },
        {
          text: projectCopy.underStockholm.proof.linkedin,
          sources: [
            {
              label: messages.projects.linkLabels.linkedinLaunch,
              url: "https://www.linkedin.com/posts/joel-h%C3%A4gvall-810601147_nu-kan-man-%C3%A5ka-hela-stockholms-tunnelbana-ugcPost-7511337127058690048-Tqy8/",
              iconName: "linkedin",
            },
          ],
        },
      ],
    },
    demoUrl: "https://understockholm.com",
    image: "/media/under-stockholm.webp",
    photo: {
      src: "/media/founder-house-stage.webp",
      width: 800,
      height: 1000,
      alt: projectCopy.underStockholm.photo.alt,
      caption: projectCopy.underStockholm.photo.caption,
    },
  },
  {
    title: projectCopy.resiliaAI.title,
    description: projectCopy.resiliaAI.summary,
    technologies: [
      "React",
      "TypeScript",
      "TanStack",
      "Supabase",
      "PostgreSQL",
      "Vercel AI SDK",
      "OpenRouter",
      "Berget AI",
      "Hugging Face",
      "RAG",
      "AI Agents",
    ],
    iconName: "shield",
    status: projectCopy.resiliaAI.status,
    prominence: "featured",
    caseStudy: {
      problem: projectCopy.resiliaAI.problem,
      built: points(projectCopy.resiliaAI.built),
      proof: points(projectCopy.resiliaAI.proof),
    },
  },
  {
    title: projectCopy.jarvis.title,
    description: projectCopy.jarvis.summary,
    technologies: ["SwiftUI", "Ollama", "MCP"],
    owner: "joelhagvall",
    repo: "jarvis-chat",
    iconName: "bot",
    prominence: "supporting",
    caseStudy: {
      problem: projectCopy.jarvis.problem,
      built: [{ text: projectCopy.jarvis.built }],
      proof: [
        {
          text: projectCopy.jarvis.proof,
          sources: [
            {
              label: messages.projects.linkLabels.github,
              url: getGitHubUrl("joelhagvall", "jarvis-chat"),
              iconName: "github",
            },
          ],
        },
      ],
    },
    image: "/media/jarvis-chat.webp",
  },
  {
    title: projectCopy.torScraper.title,
    description: projectCopy.torScraper.summary,
    technologies: ["Python", "Tor", "matplotlib", "pandas", "beautifulsoup"],
    owner: "joelhagvall",
    repo: "tor-onion-site-scraper",
    iconName: "code",
    prominence: "supporting",
    caseStudy: {
      problem: projectCopy.torScraper.problem,
      built: [{ text: projectCopy.torScraper.built }],
      proof: [
        {
          text: projectCopy.torScraper.proof,
          sources: [
            {
              label: messages.projects.linkLabels.diva,
              url: "https://su.diva-portal.org/smash/record.jsf?pid=diva2%3A1955538",
              iconName: "stockholm-university",
            },
            {
              label: messages.projects.linkLabels.github,
              url: getGitHubUrl("joelhagvall", "tor-onion-site-scraper"),
              iconName: "github",
            },
          ],
        },
      ],
    },
    publicationUrl:
      "https://su.diva-portal.org/smash/record.jsf?pid=diva2%3A1955538",
  },
  {
    title: projectCopy.carspotter.title,
    description: projectCopy.carspotter.summary,
    technologies: [
      "Flutter",
      "Google Maps API",
      "Plate Recognizer API",
      "Firebase",
    ],
    owner: "joelhagvall",
    repo: "PVT15-Project",
    iconName: "smartphone",
    prominence: "earlier",
  },
  {
    title: projectCopy.spotifyPlaylistGenerator.title,
    description: projectCopy.spotifyPlaylistGenerator.summary,
    technologies: ["Python", "PySimpleGUI", "Spotify API"],
    owner: "joelhagvall",
    repo: "spotify-random-playlist-generator",
    iconName: "headphones",
    prominence: "earlier",
  },
];
