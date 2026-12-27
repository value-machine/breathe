import { useEffect } from "react";

/**
 * Shows `title` in the browser tab while it is a string; null leaves the current title alone.
 * The title from before the hook took over comes back when it stops (null or unmount).
 */
export const useDocumentTitle = (title: string | null): void => {
  const active = title !== null;

  useEffect(() => {
    if (!active) return undefined;
    const previous = document.title;
    return () => {
      document.title = previous;
    };
  }, [active]);

  useEffect(() => {
    if (title !== null) document.title = title;
  }, [title]);
};
