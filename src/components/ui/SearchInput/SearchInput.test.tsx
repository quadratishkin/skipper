import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SearchInput } from "./SearchInput";

describe("SearchInput", () => {
  it("показывает кнопку очистки и очищает значение", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(
      <SearchInput value="Анна" onChange={onChange} placeholder="Поиск" />,
    );

    await user.click(screen.getByRole("button", { name: "Очистить поиск" }));
    expect(onChange).toHaveBeenCalledWith("");

    rerender(<SearchInput value="" onChange={onChange} placeholder="Поиск" />);
    expect(
      screen.queryByRole("button", { name: "Очистить поиск" }),
    ).not.toBeInTheDocument();
  });
});
