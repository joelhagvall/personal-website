import type { Metadata } from "next";
import { PAGE_METADATA } from "@/data/seo-metadata";

export const metadata: Metadata = PAGE_METADATA.securityPolicy;

export default function SecurityPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
