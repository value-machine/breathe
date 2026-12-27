import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useDocumentTitle } from "./useDocumentTitle";

describe("useDocumentTitle", () => {
  beforeEach(() => {
    document.title = "Breathe";
  });

  it("should show the given title when it is set", () => {
    renderHook(() => useDocumentTitle("Hold · 12"));

    expect(document.title).toBe("Hold · 12");
  });

  it("should restore the previous title when it becomes null", () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: "Hold · 12" as string | null },
    });

    rerender({ title: null });

    expect(document.title).toBe("Breathe");
  });

  it("should restore the previous title when unmounted after several updates", () => {
    const { rerender, unmount } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: "Hold · 12" as string | null },
    });
    rerender({ title: "Hold · 11" });

    unmount();

    expect(document.title).toBe("Breathe");
  });
});
