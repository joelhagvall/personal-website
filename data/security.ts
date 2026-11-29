/**
 * Centralized security policy content
 * All security-related text in one place
 */

export const SECURITY_CONTENT = {
  page: {
    title: "Security Policy",
  },

  responsibleDisclosure: {
    title: "Responsible Disclosure",
    intro:
      "I appreciate security researchers who help me maintain the security and privacy of my website visitors. If you discover a security vulnerability, I encourage you to report it to me responsibly.",
    whatToReport: {
      title: "What to report:",
      items: [
        "Cross-site scripting (XSS)",
        "Data exposure",
        "Any other security-related issues",
      ],
    },
  },

  howToReport: {
    title: "How to Report",
    steps: [
      {
        number: "1",
        title: "Email me directly",
        description: "Send your report to:",
      },
      {
        number: "2",
        title: "Include detailed information",
        description:
          "Provide a clear description of the vulnerability, steps to reproduce, and potential impact.",
      },
    ],
  },

  whatToExpect: {
    title: "What to Expect",
    timeline: [
      {
        time: "48 hours",
        description: "Initial acknowledgment of your report",
      },
      {
        time: "1-2 weeks",
        description: "Assessment and validation of the vulnerability",
      },
      {
        time: "2-4 weeks",
        description: "Fix development and testing",
      },
      {
        time: "Upon fix",
        description: "Public disclosure and acknowledgment",
      },
    ],
  },

  guidelines: {
    title: "Guidelines",
    items: [
      "Do not disrupt the site or run automated tools that degrade availability.",
      "Do not disclose a vulnerability publicly before it has been fixed.",
      "Ask for permission before running intrusive tests.",
    ],
  },

  recognition: {
    title: "Recognition",
    text: "Security researchers who responsibly disclose vulnerabilities will be acknowledged on this page (with their permission) and may be eligible for recognition in my security hall of fame.",
  },

  contact: {
    title: "Contact Information",
    securityEmailLabel: "Security Email:",
    securityTxtLabel: "Security.txt:",
    securityTxtPath: "/.well-known/security.txt",
    generalInquiries:
      "For general inquiries, please use the contact information on my",
    aboutPageLink: "contact page",
  },
} as const;
