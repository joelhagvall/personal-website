export type ClipboardStatus = "idle" | "copied" | "failed";

export function createClipboardFeedback(
  write: (_text: string) => Promise<void>,
  publish: (_status: ClipboardStatus) => void,
) {
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function cancel() {
    generation += 1;
    clearTimeout(timer);
    timer = undefined;
  }

  async function copy(text: string) {
    cancel();
    const current = generation;
    let status: ClipboardStatus;
    try {
      await write(text);
      status = "copied";
    } catch {
      status = "failed";
    }
    if (current !== generation) return;
    publish(status);
    timer = setTimeout(() => {
      timer = undefined;
      publish("idle");
    }, 2000);
  }

  return { copy, cancel };
}
