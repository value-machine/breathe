import { useEffect } from "react";

/**
 * Keeps the screen on while `active` is true (Screen Wake Lock API). The browser drops the lock
 * when the page is hidden, so it is requested again when the page becomes visible. Browsers
 * without the API, or that refuse the request (battery saver), simply let the screen sleep.
 */
export const useScreenWakeLock = (active: boolean): void => {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return undefined;
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const request = async (): Promise<void> => {
      try {
        const next = await navigator.wakeLock.request("screen");
        if (disposed) void next.release().catch(() => {});
        else sentinel = next;
      } catch {
        // Refused or unsupported: the screen may sleep, the session still runs.
      }
    };
    const onVisibilityChange = (): void => {
      if (document.visibilityState === "visible" && (!sentinel || sentinel.released)) {
        void request();
      }
    };

    void request();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      void sentinel?.release().catch(() => {});
    };
  }, [active]);
};
