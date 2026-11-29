"use client";

import { useClipboard } from "@/hooks/useClipboard";
import { CalendarClock, Check, Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { FREELANCE } from "@/data/freelance";

export function FreelanceInquiryForm() {
  const { status: copyEmailState, copy } = useClipboard();
  const handleCopyEmail = () => copy(FREELANCE.contact.email);

  return (
    <Card className="overflow-hidden border-white/10 bg-white/4 text-foreground">
      <CardContent className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="space-y-4">
          <Button
            asChild
            size="lg"
            className="h-12 w-full gap-2.5 bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/90 sm:w-auto"
          >
            <a
              href={FREELANCE.contact.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
              {FREELANCE.contact.bookingLabel}
            </a>
          </Button>

          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{FREELANCE.contact.backupLabel}</span>
            <a
              href={`mailto:${FREELANCE.contact.email}`}
              className="font-medium text-foreground underline-offset-4 transition-colors hover:text-foreground/80 hover:underline"
            >
              {FREELANCE.contact.email}
            </a>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-black/20 p-4 lg:w-80">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <Button
              asChild
              variant="outline"
              className="w-full justify-center gap-2.5 border-white/10 bg-transparent px-4 text-foreground hover:bg-white/10 hover:text-foreground"
            >
              <a href={`mailto:${FREELANCE.contact.email}`}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                {FREELANCE.contact.emailCtaLabel}
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyEmail}
              className="w-full justify-center gap-2.5 border-white/10 bg-transparent px-4 text-foreground hover:bg-white/10 hover:text-foreground"
            >
              {copyEmailState === "copied" ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {copyEmailState === "copied"
                ? FREELANCE.contact.copiedLabel
                : copyEmailState === "failed"
                  ? FREELANCE.contact.copyFailedLabel
                  : FREELANCE.contact.copyEmailLabel}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
