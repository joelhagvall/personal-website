import { createClipboardFeedback } from "./clipboard-feedback";

describe("clipboard feedback", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("keeps the latest copy visible for its full duration", async () => {
    const publish = jest.fn();
    const write = jest.fn(async (_text: string) => {});
    const feedback = createClipboardFeedback(write, publish);
    await feedback.copy("first");
    jest.advanceTimersByTime(1500);
    await feedback.copy("second");
    jest.advanceTimersByTime(500);
    expect(publish.mock.calls).toEqual([["copied"], ["copied"]]);
    jest.advanceTimersByTime(1500);
    expect(publish.mock.calls).toEqual([["copied"], ["copied"], ["idle"]]);
    expect(write.mock.calls).toEqual([["first"], ["second"]]);
  });

  it("ignores an older clipboard request that finishes after the latest one", async () => {
    let rejectFirst: ((_reason: Error) => void) | undefined;
    const publish = jest.fn();
    const feedback = createClipboardFeedback(
      (text) => text === "first" ? new Promise<void>((_resolve, reject) => { rejectFirst = reject; }) : Promise.resolve(),
      publish,
    );
    const first = feedback.copy("first");
    await feedback.copy("second");
    rejectFirst?.(new Error("denied"));
    await first;
    expect(publish.mock.calls).toEqual([["copied"]]);
  });

  it("reports denied writes and clears their feedback", async () => {
    const publish = jest.fn();
    const feedback = createClipboardFeedback(() => { throw new Error("unavailable"); }, publish);
    await feedback.copy("address");
    expect(publish).toHaveBeenLastCalledWith("failed");
    jest.advanceTimersByTime(2000);
    expect(publish).toHaveBeenLastCalledWith("idle");
  });

  it("cancels both active timers and requests still pending at unmount", async () => {
    const publish = jest.fn();
    let complete: (() => void) | undefined;
    const feedback = createClipboardFeedback(
      (text) => text === "pending" ? new Promise<void>((resolve) => { complete = resolve; }) : Promise.resolve(),
      publish,
    );
    await feedback.copy("ready");
    feedback.cancel();
    jest.runAllTimers();
    expect(publish.mock.calls).toEqual([["copied"]]);
    const pending = feedback.copy("pending");
    feedback.cancel();
    complete?.();
    await pending;
    expect(publish.mock.calls).toEqual([["copied"]]);
    expect(jest.getTimerCount()).toBe(0);
  });
});
