import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthPage } from "./AuthPage";
import { getMe, login, register as registerUser } from "../../api/auth";
import type { User } from "../../api/auth";
import { ApiError } from "../../api/core";
import { ROUTES } from "../../constants/routes";
import { UserRole } from "../../types/user";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  setUser: vi.fn(),
}));

vi.mock("../../api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../api/auth")>();

  return {
    ...actual,
    login: vi.fn(),
    register: vi.fn(),
    getMe: vi.fn(),
    setAccessToken: vi.fn(),
  };
});

vi.mock("../../hooks/useAuth", async () => {
  const { useState } = await import("react");

  return {
    useAuth: () => {
      const [user, setUser] = useState<User | null>(null);

      return {
        user,
        isLoading: false,
        setUser: (next: User) => {
          mocks.setUser(next);
          setUser(next);
        },
      };
    },
  };
});

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();

  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

const mockUser = {
  id: 42,
  name: "Иван",
  last_name: "Иванов",
  email: "ivan@example.com",
  role: UserRole.MENTOR,
};

const renderAuthPage = () =>
  render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  );

describe("AuthPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(login).mockResolvedValue(undefined);
    vi.mocked(registerUser).mockResolvedValue(undefined);
    vi.mocked(getMe).mockResolvedValue(mockUser);
  });

  it("логинит пользователя и ведёт в профиль", async () => {
    const user = userEvent.setup();
    renderAuthPage();

    await user.type(
      screen.getByLabelText("Электронная почта"),
      "user@example.com",
    );
    await user.type(screen.getByLabelText("Пароль"), "password123");
    await user.click(screen.getByRole("button", { name: "войти" }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "password123",
      });
    });
    expect(getMe).toHaveBeenCalledTimes(1);
    expect(mocks.setUser).toHaveBeenCalledWith(mockUser);
    expect(mocks.navigate).toHaveBeenCalledWith(ROUTES.profile, {
      replace: true,
    });
  });

  it("регистрирует пользователя и сразу авторизует его", async () => {
    const user = userEvent.setup();
    renderAuthPage();

    await user.click(screen.getByRole("tab", { name: "Регистрация" }));
    await user.type(
      screen.getByLabelText("Электронная почта"),
      "new@example.com",
    );
    await user.type(screen.getByLabelText("Имя"), "Иван");
    await user.type(screen.getByLabelText("Фамилия"), "Иванов");
    await user.type(screen.getByLabelText("Пароль"), "password123");
    await user.type(screen.getByLabelText("Повторите пароль"), "password123");
    await user.click(screen.getByRole("checkbox", { name: /Я согласен/ }));
    await user.click(
      screen.getByRole("checkbox", { name: /Я даю отдельное согласие/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "зарегистрироваться" }),
    );

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledWith({
        email: "new@example.com",
        password: "password123",
        name: "Иван",
        last_name: "Иванов",
      });
    });
    expect(login).toHaveBeenCalledWith({
      email: "new@example.com",
      password: "password123",
    });
    expect(mocks.setUser).toHaveBeenCalledWith(mockUser);
    expect(mocks.navigate).toHaveBeenCalledWith(ROUTES.profile, {
      replace: true,
    });
  });

  it("показывает ошибку сервера рядом с полем", async () => {
    const user = userEvent.setup();
    vi.mocked(login).mockRejectedValueOnce(
      new ApiError("validation_error", "Проверьте поля", {
        email: ["Такой email уже занят"],
      }),
    );
    renderAuthPage();

    await user.type(
      screen.getByLabelText("Электронная почта"),
      "user@example.com",
    );
    await user.type(screen.getByLabelText("Пароль"), "password123");
    await user.click(screen.getByRole("button", { name: "войти" }));

    expect(
      await screen.findByText("Такой email уже занят"),
    ).toBeInTheDocument();
    expect(getMe).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
