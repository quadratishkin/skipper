import { describe, expect, it } from "vitest";

import { loginSchema, registerSchema } from "./authSchema";
import { MIN_PASSWORD_LENGTH } from "../../constants/values";

const validPassword = "password123";

describe("loginSchema", () => {
  it("принимает корректный email и пароль", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: validPassword,
    });

    expect(result.success).toBe(true);
  });

  it("отклоняет некорректный email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: validPassword,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Некорректный email");
  });

  it("отклоняет короткий пароль", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "a".repeat(MIN_PASSWORD_LENGTH - 1),
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      `Минимум ${MIN_PASSWORD_LENGTH} символов`,
    );
  });
});

describe("registerSchema", () => {
  const validRegistration = {
    email: "user@example.com",
    name: "Иван",
    last_name: "Иванов",
    password: validPassword,
    passwordRepeat: validPassword,
    agreement: true,
    distributionAgreement: true,
  };

  it("принимает корректную регистрацию", () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it("требует совпадения паролей", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      passwordRepeat: "another-password",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Пароли не совпадают");
  });

  it("требует обязательные согласия", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      agreement: false,
      distributionAgreement: false,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(
      expect.arrayContaining([
        "Необходимо согласиться с документами",
        "Необходимо согласие на распространение данных",
      ]),
    );
  });
});
