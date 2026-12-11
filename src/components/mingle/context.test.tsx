import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import { DemoProvider, useDemo } from "./context";
function Card() {
  const { prompts } = useDemo();
  return <output data-testid="board">{prompts.join("|")}</output>;
}
function Navigation() {
  const [show, setShow] = useState(true);
  return (
    <>
      <button onClick={() => setShow(!show)}>Navigate</button>
      {show && <Card />}
    </>
  );
}
describe("Visit bingo board", () => {
  it("retains shuffled square order when the attendee view remounts", () => {
    render(
      <DemoProvider>
        <Navigation />
      </DemoProvider>,
    );
    const before = screen.getByTestId("board").textContent;
    expect(before?.split("|")).toHaveLength(16);
    fireEvent.click(screen.getByText("Navigate"));
    fireEvent.click(screen.getByText("Navigate"));
    expect(screen.getByTestId("board").textContent).toBe(before);
  });
});
