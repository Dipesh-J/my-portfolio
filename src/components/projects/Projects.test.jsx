import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import Pixel from "./Pixel";

const button = name => screen.getByRole("button", { name });

test("editing after undo replaces the redo branch", () => {
  render(<Pixel />);
  const first = button("Row 1, column 1");
  const second = button("Row 1, column 2");
  expect(button("Undo")).toBeDisabled();

  fireEvent.click(first);
  fireEvent.click(button("Undo"));
  expect(first).toHaveAttribute("aria-pressed", "false");
  expect(button("Redo")).toBeEnabled();
  fireEvent.click(second);
  expect(button("Redo")).toBeDisabled();
  expect(first).toHaveAttribute("aria-pressed", "false");
  expect(second).toHaveAttribute("aria-pressed", "true");
});

test("clearing the canvas can be undone and redone", () => {
  render(<Pixel />);
  const clear = button("Clear drawing");
  fireEvent.click(clear);
  expect(clear).toBeDisabled();
  fireEvent.click(button("Undo"));
  expect(clear).toBeEnabled();
  fireEvent.click(button("Redo"));
  expect(clear).toBeDisabled();
});
