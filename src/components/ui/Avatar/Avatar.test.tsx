import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("показывает инициалы, если фото нет", () => {
    render(<Avatar name="Иван" lastName="Иванов" />);

    expect(screen.getByText("ИИ")).toBeInTheDocument();
  });

  it('показывает человечка при fallback="icon"', () => {
    const { container } = render(<Avatar name="Иван" fallback="icon" />);

    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("показывает инициалы, если фото не загрузилось", () => {
    const { container } = render(
      <Avatar
        src="https://example.com/broken.jpg"
        name="Анна"
        lastName="Смирнова"
      />,
    );

    const image = container.querySelector("img");
    expect(image).not.toBeNull();

    fireEvent.error(image as HTMLImageElement);

    expect(screen.getByText("АС")).toBeInTheDocument();
  });
});
