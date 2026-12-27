import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScreenWakeLock } from "./useScreenWakeLock";

const installWakeLock = () => {
  const release = vi.fn(() => Promise.resolve());
  const request = vi.fn(() => Promise.resolve({ released: false, release }));
  Object.defineProperty(navigator, "wakeLock", { value: { request }, configurable: true });
  return { request, release };
};

describe("useScreenWakeLock", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "wakeLock");
  });

  it("should request a screen wake lock when active", async () => {
    const { request } = installWakeLock();

    renderHook(() => useScreenWakeLock(true));

    await waitFor(() => expect(request).toHaveBeenCalledWith("screen"));
  });

  it("should not request a wake lock when inactive", () => {
    const { request } = installWakeLock();

    renderHook(() => useScreenWakeLock(false));

    expect(request).not.toHaveBeenCalled();
  });

  it("should release the wake lock when it becomes inactive", async () => {
    const { request, release } = installWakeLock();
    const { rerender } = renderHook(({ active }) => useScreenWakeLock(active), {
      initialProps: { active: true },
    });
    await waitFor(() => expect(request).toHaveBeenCalled());
    await Promise.resolve();

    rerender({ active: false });

    expect(release).toHaveBeenCalled();
  });

  it("should do nothing when the browser has no wake lock API", () => {
    expect(() => renderHook(() => useScreenWakeLock(true))).not.toThrow();
  });
});
