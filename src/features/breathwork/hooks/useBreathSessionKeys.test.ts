import { fireEvent, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useBreathSessionKeys } from "./useBreathSessionKeys";

const setup = () => {
  const handlers = { onTogglePause: vi.fn(), onStop: vi.fn() };
  renderHook(() => useBreathSessionKeys(handlers));
  return handlers;
};

describe("useBreathSessionKeys", () => {
  it("should toggle pause when Space is pressed on the page", () => {
    const { onTogglePause } = setup();

    fireEvent.keyDown(document.body, { key: " " });

    expect(onTogglePause).toHaveBeenCalledTimes(1);
  });

  it("should stop the session when Escape is pressed", () => {
    const { onStop } = setup();

    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("should leave Space to a focused button when a button has focus", () => {
    const { onTogglePause } = setup();
    const button = document.createElement("button");
    document.body.append(button);

    fireEvent.keyDown(button, { key: " " });

    expect(onTogglePause).not.toHaveBeenCalled();
    button.remove();
  });

  it("should ignore Space when a modifier key is held", () => {
    const { onTogglePause } = setup();

    fireEvent.keyDown(document.body, { key: " ", ctrlKey: true });

    expect(onTogglePause).not.toHaveBeenCalled();
  });
});
