import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BreathePage } from "./BreathePage";

describe("BreathePage", () => {
  it("should show the timer view when Play is pressed with the default settings", async () => {
    render(<BreathePage />);

    await userEvent.click(screen.getByRole("button", { name: "Play" }));

    expect(screen.getByRole("region", { name: "Breathing session" })).toBeInTheDocument();
    expect(screen.getByText("Breathe in")).toBeInTheDocument();
  });

  it("should return to the settings form when Stop is pressed during a session", async () => {
    render(<BreathePage />);
    await userEvent.click(screen.getByRole("button", { name: "Play" }));

    await userEvent.click(screen.getByRole("button", { name: "Stop" }));

    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Breathing session" })).not.toBeInTheDocument();
  });

  it("should restore the settings of the last session when the page opens again", async () => {
    const { unmount } = render(<BreathePage />);
    fireEvent.change(screen.getByLabelText("Rounds"), { target: { value: "5" } });
    await userEvent.click(screen.getByRole("button", { name: "Play" }));
    unmount();

    render(<BreathePage />);

    expect(screen.getByLabelText("Rounds")).toHaveValue(5);
  });

  it("should keep the default settings when a change was never played", () => {
    const { unmount } = render(<BreathePage />);
    fireEvent.change(screen.getByLabelText("Rounds"), { target: { value: "5" } });
    unmount();

    render(<BreathePage />);

    expect(screen.getByLabelText("Rounds")).toHaveValue(3);
  });
});
