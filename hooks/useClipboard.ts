"use client";

import { useEffect, useMemo, useState } from "react";
import { createClipboardFeedback, type ClipboardStatus } from "@/lib/clipboard-feedback";

export function useClipboard() {
  const [status, setStatus] = useState<ClipboardStatus>("idle");
  const feedback = useMemo(
    () => createClipboardFeedback((text) => navigator.clipboard.writeText(text), setStatus),
    [],
  );
  useEffect(() => feedback.cancel, [feedback]);
  return { status, copy: feedback.copy };
}
