import { useEffect } from "react";

export interface BreathSessionKeyHandlers {
  /** Space: pause a running session or resume a paused one. */
  onTogglePause: () => void;
  /** Escape: end the session. */
  onStop: () => void;
}

/** Controls that already act on Space themselves, so the shortcut must not act twice. */
const handlesSpaceItself = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["BUTTON", "INPUT", "TEXTAREA", "SELECT", "A"].includes(target.tagName));

/** Keyboard controls during a session: Space pauses or resumes, Escape stops. */
export const useBreathSessionKeys = ({ onTogglePause, onStop }: BreathSessionKeyHandlers): void => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        onStop();
      } else if (event.key === " " && !handlesSpaceItself(event.target)) {
        event.preventDefault();
        onTogglePause();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onTogglePause, onStop]);
};
